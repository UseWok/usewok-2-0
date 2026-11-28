CREATE TABLE public.onboarding_checklist (
  user_id uuid NOT NULL,
  step text NOT NULL,
  completed_at timestamptz,
  dismissed boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, step)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.onboarding_checklist TO authenticated;
GRANT ALL ON public.onboarding_checklist TO service_role;
ALTER TABLE public.onboarding_checklist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own checklist" ON public.onboarding_checklist
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.deliverable_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id uuid NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id),
  customer_id uuid NOT NULL,
  version integer NOT NULL DEFAULT 1,
  rating integer NOT NULL,
  question text,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.deliverable_feedback TO authenticated;
GRANT ALL ON public.deliverable_feedback TO service_role;
ALTER TABLE public.deliverable_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read their own feedback" ON public.deliverable_feedback
  FOR SELECT TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Staff read all feedback" ON public.deliverable_feedback
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

ALTER TABLE public.deliverables ADD COLUMN version integer NOT NULL DEFAULT 1;
ALTER TABLE public.deliverables ADD COLUMN destinations jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.deliverables ADD COLUMN approved_version integer;

CREATE OR REPLACE FUNCTION public.submit_deliverable_feedback(_deliverable_id uuid, _rating integer, _comment text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d public.deliverables%ROWTYPE;
  row public.deliverable_feedback%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF _rating IS NULL OR _rating < 1 OR _rating > 5 THEN RAISE EXCEPTION 'invalid_rating'; END IF;
  SELECT * INTO d FROM public.deliverables WHERE id = _deliverable_id;
  IF NOT FOUND OR d.customer_id <> auth.uid() THEN RAISE EXCEPTION 'not_found'; END IF;
  INSERT INTO public.deliverable_feedback (deliverable_id, order_id, customer_id, version, rating, question, comment)
  VALUES (d.id, d.workspace_id, auth.uid(), d.version, _rating,
    CASE _rating WHEN 1 THEN 'What''s incorrect or missing?' WHEN 2 THEN 'What needs the most work?' WHEN 3 THEN 'What would make this better?' WHEN 4 THEN 'Anything you''d like polished?' ELSE 'What worked especially well?' END,
    NULLIF(left(trim(COALESCE(_comment, '')), 2000), ''))
  RETURNING * INTO row;
  PERFORM public.notify_staff('deliverable.feedback', 'New customer feedback', coalesce(d.title, 'A deliverable') || ' received a ' || _rating || '/5 rating.', d.workspace_id, '/admin/content');
  RETURN jsonb_build_object('id', row.id, 'rating', row.rating, 'version', row.version, 'created_at', row.created_at);
END;
$$;

CREATE OR REPLACE FUNCTION public.save_deliverable_draft(_deliverable_id uuid, _content text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d public.deliverables%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT * INTO d FROM public.deliverables WHERE id = _deliverable_id;
  IF NOT FOUND OR d.customer_id <> auth.uid() THEN RAISE EXCEPTION 'not_found'; END IF;
  IF d.status NOT IN ('needs_review', 'in_review', 'draft', 'changes_requested') THEN RAISE EXCEPTION 'not_editable'; END IF;
  UPDATE public.deliverables
  SET content = left(_content, 200000),
      version = d.version + 1,
      approved_version = NULL,
      status = 'needs_review',
      updated_at = now()
  WHERE id = d.id;
  PERFORM public.notify_staff('deliverable.edited', 'Customer edited a draft', coalesce(d.title, 'A deliverable') || ' was edited by the customer (version ' || (d.version + 1) || ').', d.workspace_id, '/admin/content');
  RETURN jsonb_build_object('id', d.id, 'version', d.version + 1);
END;
$$;