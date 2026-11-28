ALTER TABLE public.deliverables DROP CONSTRAINT deliverables_type_check;
ALTER TABLE public.deliverables ADD CONSTRAINT deliverables_type_check CHECK (type IN ('directory','backlink','editorial_article','aeo_article','seo_article','long_term_seo','linkedin_post','x_post','youtube_video','youtube_short','buyer_placement','monthly_report','campaign_visual'));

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
    WHERE p.resource_snapshot->>'feature_type' IN('editorial_article','aeo_article','seo_article','long_term_seo','social_post','linkedin_post','x_post','youtube_video','youtube_short','buyer_placement','monthly_report','campaign_visual')) s;
  INSERT INTO public.deliverables(workspace_id,order_id,customer_id,category,type,channel,title,status,planned_at,idempotency_key,metadata,customer_visible)
  SELECT _order_id,_order_id,o.customer_id,
    CASE WHEN w.ft IN('editorial_article','buyer_placement','monthly_report','campaign_visual') THEN 'editorial' WHEN w.ft IN('aeo_article','seo_article','long_term_seo') THEN 'aeo_seo' ELSE 'social' END,
    CASE WHEN w.ft='social_post' THEN CASE WHEN 'x'=ANY(nets) AND (NOT('linkedin'=ANY(nets)) OR w.n%2=0) THEN 'x_post' ELSE 'linkedin_post' END ELSE w.ft END,
    CASE WHEN w.ft='social_post' THEN CASE WHEN 'x'=ANY(nets) AND (NOT('linkedin'=ANY(nets)) OR w.n%2=0) THEN 'x' ELSE 'linkedin' END WHEN w.ft='linkedin_post' THEN 'linkedin' WHEN w.ft='x_post' THEN 'x' WHEN w.ft LIKE 'youtube%' THEN 'youtube' ELSE NULL END,
    w.title||' '||w.n,'planned',w.planned,w.k,jsonb_build_object('created_by','system','source','plan'),true FROM _want w WHERE NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.idempotency_key=w.k);
  GET DIAGNOSTICS c=ROW_COUNT;
  UPDATE public.deliverables d SET planned_at=w.planned FROM _want w WHERE d.idempotency_key=w.k AND d.status IN('planned','preparing') AND d.planned_at IS DISTINCT FROM w.planned;
  UPDATE public.deliverables d SET status='cancelled' WHERE d.order_id=_order_id AND d.idempotency_key LIKE 'plan:%' AND d.status IN('planned','preparing') AND NOT EXISTS(SELECT 1 FROM _want w WHERE w.k=d.idempotency_key);
  RETURN c;
END $$;

CREATE OR REPLACE FUNCTION public.resolve_authority_offer(_workspace_id uuid DEFAULT NULL::uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); o record; bought boolean; available timestamptz; entitled boolean; simulation boolean; finished boolean; ready boolean; last_finished timestamptz; counts jsonb; authority_id uuid;
BEGIN
IF uid IS NULL THEN RETURN jsonb_build_object('visible',false); END IF;
SELECT ord.*,p.code INTO o FROM public.orders ord JOIN public.products p ON p.id=ord.product_id WHERE ord.customer_id=uid AND ord.status='paid' AND ord.archived_at IS NULL AND p.code='growth' AND (_workspace_id IS NULL OR ord.id=_workspace_id OR ord.id=(SELECT parent_order_id FROM public.orders WHERE id=_workspace_id AND customer_id=uid AND archived_at IS NULL)) ORDER BY ord.purchased_at DESC NULLS LAST,ord.created_at DESC LIMIT 1;
IF NOT FOUND THEN RETURN jsonb_build_object('visible',false); END IF;
simulation:=coalesce(o.metadata->>'simulation','false')='true';
IF NOT simulation THEN SELECT max(at) INTO last_finished FROM (SELECT greatest(i.completed_at,i.verified_at) at FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN ('delivered','verified') UNION ALL SELECT d.published_at FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status IN ('published','live')) events; END IF;
available:=public.authority_offer_at(o.starts_at,CASE WHEN o.fulfillment_completed_at IS NULL THEN NULL ELSE greatest(o.fulfillment_completed_at,last_finished) END);
finished:=o.fulfillment_status='completed' AND (simulation OR (NOT EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status NOT IN ('delivered','verified','cancelled')) AND NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status NOT IN ('published','live','cancelled')) AND (EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id) OR EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id))));
ready:=finished AND available IS NOT NULL AND now()>=available;
SELECT EXISTS(SELECT 1 FROM public.orders a JOIN public.products p ON p.id=a.product_id WHERE a.parent_order_id=o.id AND a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority') INTO bought;
SELECT a.id INTO authority_id FROM public.orders a JOIN public.products p ON p.id=a.product_id JOIN public.subscriptions s ON s.stripe_subscription_id=a.stripe_subscription_id AND s.user_id=uid AND s.environment=o.environment AND s.price_id='authority_monthly' WHERE a.parent_order_id=o.id AND a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority' AND ((s.status IN ('active','trialing','past_due') AND (s.current_period_end IS NULL OR s.current_period_end>now())) OR (s.status='canceled' AND s.current_period_end>now())) ORDER BY a.starts_at DESC LIMIT 1;
entitled:=authority_id IS NOT NULL;
SELECT coalesce(jsonb_agg(jsonb_build_object('type',kind,'quantity',qty) ORDER BY kind),'[]'::jsonb) INTO counts FROM (SELECT kind,count(*) qty FROM (SELECT d.type kind FROM public.deliverables d WHERE d.workspace_id=o.id AND d.customer_visible AND d.status IN ('published','live') UNION ALL SELECT 'directory_submission' FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.customer_visible AND i.status IN ('delivered','verified')) completed GROUP BY kind) grouped;
RETURN jsonb_build_object('workspace_id',o.id,'authority_workspace_id',authority_id,'available_at',available,'server_now',now(),'growth_completed',ready,'recap_pending',ready AND o.completion_recap_seen_at IS NULL AND NOT bought,'recap_seen_at',o.completion_recap_seen_at,'completed_counts',CASE WHEN ready THEN counts ELSE '[]'::jsonb END,'visible',bought OR NOT simulation OR (ready AND o.completion_recap_seen_at IS NOT NULL),'purchased',bought,'active',entitled,'simulation',simulation,'can_purchase',NOT simulation AND NOT entitled);
END $$;
REVOKE ALL ON FUNCTION public.resolve_authority_offer(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.resolve_authority_offer(uuid) TO authenticated,service_role;