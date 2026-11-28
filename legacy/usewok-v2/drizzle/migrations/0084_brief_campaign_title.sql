CREATE OR REPLACE FUNCTION public.save_brand_brief(_order_id uuid, _data jsonb)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o record; clean jsonb;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id AND customer_id = auth.uid() AND status = 'paid' AND archived_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
  IF public.order_work_open(_order_id) THEN RAISE EXCEPTION 'The brand brief is locked'; END IF;
  IF jsonb_typeof(_data) <> 'object' OR length(_data::text) > 20000 THEN RAISE EXCEPTION 'Invalid brief'; END IF;
  IF _data ? 'campaign' AND jsonb_typeof(_data->'campaign') <> 'object' THEN RAISE EXCEPTION 'Invalid campaign'; END IF;
  IF _data ? 'campaign_title' AND jsonb_typeof(_data->'campaign_title') NOT IN ('string','null') THEN RAISE EXCEPTION 'Invalid title'; END IF;
  SELECT coalesce(jsonb_object_agg(key, CASE WHEN key = 'campaign_title' AND jsonb_typeof(value) = 'string' THEN to_jsonb(left(value #>> '{}', 60)) ELSE value END), '{}'::jsonb) INTO clean FROM jsonb_each(_data)
    WHERE key IN ('product','product_tags','audience','audience_tags','positioning','facts','messaging','avoid','competitors','competitor_notes','links','campaign','company_name','website','campaign_title');
  INSERT INTO public.brand_briefs(order_id, data, updated_at) VALUES (_order_id, clean, now())
  ON CONFLICT (order_id) DO UPDATE SET data = public.brand_briefs.data || EXCLUDED.data, updated_at = now();
  INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, metadata, customer_visible)
  VALUES (_order_id, 'customer', auth.uid()::text, 'brief.updated', jsonb_build_object('title', 'Brand brief updated'), true);
  RETURN 'saved';
END $function$;