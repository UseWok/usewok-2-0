CREATE OR REPLACE FUNCTION public.sync_order_deliverables(_order_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; nets text[]:='{}'; c int:=0;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid';
  IF NOT FOUND OR o.customer_id IS NULL THEN RETURN 0; END IF;
  IF o.organization_id IS NOT NULL THEN SELECT coalesce(selected_social_networks,'{}') INTO nets FROM public.organizations WHERE id=o.organization_id; END IF;
  PERFORM set_config('app.actor_type','system',true);
  CREATE TEMP TABLE IF NOT EXISTS _want(k text,ft text,n int,title text,planned timestamptz) ON COMMIT DROP;
  DELETE FROM _want WHERE k IS NOT NULL;
  INSERT INTO _want SELECT 'plan:'||_order_id||':'||ft||':'||n,ft,n,title,scheduled_for FROM (
    SELECT p.resource_snapshot->>'feature_type' ft,p.title,p.scheduled_for,row_number() OVER(PARTITION BY p.resource_snapshot->>'feature_type' ORDER BY p.idx)::int n FROM public.plan_order(_order_id) p
    WHERE p.resource_snapshot->>'feature_type' IN('editorial_article','aeo_article','seo_article','long_term_seo','social_post','linkedin_post','x_post','youtube_video','youtube_short','buyer_placement','monthly_report')) s;
  INSERT INTO public.deliverables(workspace_id,order_id,customer_id,category,type,channel,title,status,planned_at,idempotency_key,metadata,customer_visible)
  SELECT _order_id,_order_id,o.customer_id,
    CASE WHEN w.ft IN('editorial_article','buyer_placement','monthly_report') THEN 'editorial' WHEN w.ft IN('aeo_article','seo_article','long_term_seo') THEN 'aeo_seo' ELSE 'social' END,
    CASE WHEN w.ft='social_post' THEN CASE WHEN 'x'=ANY(nets) AND (NOT('linkedin'=ANY(nets)) OR w.n%2=0) THEN 'x_post' ELSE 'linkedin_post' END ELSE w.ft END,
    CASE WHEN w.ft='social_post' THEN CASE WHEN 'x'=ANY(nets) AND (NOT('linkedin'=ANY(nets)) OR w.n%2=0) THEN 'x' ELSE 'linkedin' END WHEN w.ft='linkedin_post' THEN 'linkedin' WHEN w.ft='x_post' THEN 'x' WHEN w.ft LIKE 'youtube%' THEN 'youtube' ELSE NULL END,
    w.title||' '||w.n,'planned',w.planned,w.k,jsonb_build_object('created_by','system','source','plan'),true FROM _want w WHERE NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.idempotency_key=w.k);
  GET DIAGNOSTICS c=ROW_COUNT;
  UPDATE public.deliverables d SET planned_at=w.planned FROM _want w WHERE d.idempotency_key=w.k AND d.status IN('planned','preparing') AND d.planned_at IS DISTINCT FROM w.planned;
  UPDATE public.deliverables d SET status='cancelled' WHERE d.order_id=_order_id AND d.idempotency_key LIKE 'plan:%' AND d.status IN('planned','preparing') AND NOT EXISTS(SELECT 1 FROM _want w WHERE w.k=d.idempotency_key);
  RETURN c;
END $$;