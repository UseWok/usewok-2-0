CREATE TABLE public.brand_briefs (
  order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.brand_briefs TO authenticated;
GRANT ALL ON public.brand_briefs TO service_role;
ALTER TABLE public.brand_briefs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their brief" ON public.brand_briefs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));
CREATE POLICY "Staff read briefs" ON public.brand_briefs FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()));

CREATE OR REPLACE FUNCTION public.save_brand_brief(_order_id uuid, _data jsonb)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o record; clean jsonb;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id AND customer_id = auth.uid() AND status = 'paid' AND archived_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
  IF public.order_work_open(_order_id) THEN RAISE EXCEPTION 'The brand brief is locked'; END IF;
  IF jsonb_typeof(_data) <> 'object' OR length(_data::text) > 20000 THEN RAISE EXCEPTION 'Invalid brief'; END IF;
  SELECT coalesce(jsonb_object_agg(key, value), '{}'::jsonb) INTO clean FROM jsonb_each(_data)
    WHERE key IN ('product','product_tags','audience','audience_tags','positioning','facts','messaging','avoid','competitors','competitor_notes','links');
  INSERT INTO public.brand_briefs(order_id, data, updated_at) VALUES (_order_id, clean, now())
  ON CONFLICT (order_id) DO UPDATE SET data = public.brand_briefs.data || EXCLUDED.data, updated_at = now();
  INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, metadata, customer_visible)
  VALUES (_order_id, 'customer', auth.uid()::text, 'brief.updated', jsonb_build_object('title', 'Brand brief updated'), true);
  RETURN 'saved';
END $$;
REVOKE ALL ON FUNCTION public.save_brand_brief(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_brand_brief(uuid, jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.can_edit_brief_assets(_order text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text = _order AND o.customer_id = auth.uid() AND o.status = 'paid' AND o.archived_at IS NULL)
    AND NOT public.order_work_open(_order::uuid)
$$;
CREATE OR REPLACE FUNCTION public.can_read_brief_assets(_order text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_staff(auth.uid()) OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text = _order AND o.customer_id = auth.uid())
$$;

CREATE POLICY "Brief assets read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'brand-assets' AND public.can_read_brief_assets((storage.foldername(name))[1]));
CREATE POLICY "Brief assets upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'brand-assets' AND public.can_edit_brief_assets((storage.foldername(name))[1]));
CREATE POLICY "Brief assets delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'brand-assets' AND public.can_edit_brief_assets((storage.foldername(name))[1]));