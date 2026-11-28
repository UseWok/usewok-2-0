CREATE TABLE public.funnel_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  event text NOT NULL,
  step text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT funnel_events_session_len CHECK (char_length(session_id) BETWEEN 8 AND 64),
  CONSTRAINT funnel_events_event_len CHECK (char_length(event) <= 40),
  CONSTRAINT funnel_events_step_len CHECK (step IS NULL OR char_length(step) <= 60),
  CONSTRAINT funnel_events_meta_size CHECK (pg_column_size(metadata) <= 2000)
);
CREATE INDEX funnel_events_created_idx ON public.funnel_events(created_at DESC);
CREATE INDEX funnel_events_session_idx ON public.funnel_events(session_id);
GRANT INSERT ON public.funnel_events TO anon, authenticated;
GRANT SELECT ON public.funnel_events TO authenticated;
GRANT ALL ON public.funnel_events TO service_role;
ALTER TABLE public.funnel_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone records funnel events" ON public.funnel_events FOR INSERT TO anon, authenticated
  WITH CHECK (event IN ('view','cta_click','blocked','back','answer','analysis_done','checkout_click','exit'));
CREATE POLICY "Staff read funnel events" ON public.funnel_events FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

ALTER TABLE public.product_resource_rules ADD COLUMN feature_type text NOT NULL DEFAULT 'custom';

CREATE OR REPLACE FUNCTION public.publish_product_revision(_product_id uuid, _rules jsonb)
 RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE p record; nextn int; rid uuid; r jsonb; i int := 0;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO p FROM public.products WHERE id = _product_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown product'; END IF;
  SELECT coalesce(max(revision_number), 0) + 1 INTO nextn FROM public.product_revisions WHERE product_id = _product_id;
  UPDATE public.product_revisions SET active = false WHERE product_id = _product_id AND active;
  INSERT INTO public.product_revisions(product_id, revision_number, configuration_snapshot, created_by)
  VALUES (_product_id, nextn, jsonb_build_object('code', p.code, 'name', p.name, 'type', p.type, 'duration_days', p.default_duration_days, 'stripe_price_id', p.stripe_price_id, 'rules', coalesce(_rules, '[]'::jsonb)), auth.uid())
  RETURNING id INTO rid;
  FOR r IN SELECT * FROM jsonb_array_elements(coalesce(_rules, '[]'::jsonb)) LOOP
    INSERT INTO public.product_resource_rules(product_revision_id, delivery_resource_id, quantity, sort_order, required, audience_condition, social_network_condition, task_title_override, task_description_override, feature_type)
    VALUES (rid, nullif(r->>'delivery_resource_id','')::uuid, greatest(1, least(1000, coalesce((r->>'quantity')::int, 1))), i,
      coalesce((r->>'required')::boolean, true), coalesce(nullif(r->>'audience_condition',''), 'both'), nullif(r->>'social_network_condition',''),
      nullif(r->>'task_title_override',''), nullif(r->>'task_description_override',''), coalesce(nullif(r->>'feature_type',''), 'custom'));
    i := i + 1;
  END LOOP;
  RETURN rid;
END $function$;