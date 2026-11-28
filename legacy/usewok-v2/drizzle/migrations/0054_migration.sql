CREATE TABLE public.deliverable_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  deliverable_id uuid NOT NULL REFERENCES public.deliverables(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL,
  decision text NOT NULL,
  comment text,
  actor_id uuid,
  actor_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_deliverable_reviews_deliverable ON public.deliverable_reviews(deliverable_id, created_at);
GRANT SELECT ON public.deliverable_reviews TO authenticated;
GRANT ALL ON public.deliverable_reviews TO service_role;
ALTER TABLE public.deliverable_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read reviews of own deliverables" ON public.deliverable_reviews FOR SELECT TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Staff read all reviews" ON public.deliverable_reviews FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE OR REPLACE FUNCTION public.review_deliverable(_id uuid, _decision text, _feedback text DEFAULT NULL::text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE _row public.deliverables; _name text;
BEGIN
  IF _decision NOT IN ('approve','request_changes') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  SELECT * INTO _row FROM public.deliverables WHERE id = _id AND customer_id = auth.uid() AND customer_visible;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  IF _row.status <> 'needs_review' THEN RAISE EXCEPTION 'not awaiting review'; END IF;
  SELECT coalesce(nullif(full_name,''), nullif(display_name,''), email) INTO _name FROM public.profiles WHERE id = auth.uid();
  UPDATE public.deliverables SET status = CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END, needs_review = false, customer_feedback = left(coalesce(_feedback,''), 2000) WHERE id = _id;
  INSERT INTO public.deliverable_reviews (deliverable_id, order_id, customer_id, decision, comment, actor_id, actor_name)
  VALUES (_row.id, _row.order_id, _row.customer_id, _decision, left(coalesce(_feedback,''), 2000), auth.uid(), _name);
  RETURN CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END;
END $function$;