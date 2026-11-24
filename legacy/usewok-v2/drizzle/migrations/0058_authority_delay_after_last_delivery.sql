CREATE OR REPLACE FUNCTION public.resolve_authority_offer(_workspace_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); o record; bought boolean; available timestamptz; entitled boolean; simulation boolean; finished boolean; last_finished timestamptz;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('visible',false); END IF;
  SELECT ord.*, p.code INTO o FROM public.orders ord JOIN public.products p ON p.id=ord.product_id
  WHERE ord.customer_id=uid AND ord.status='paid' AND ord.archived_at IS NULL AND p.code='growth' AND (_workspace_id IS NULL OR ord.id=_workspace_id)
  ORDER BY ord.purchased_at DESC NULLS LAST, ord.created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN jsonb_build_object('visible',false); END IF;
  simulation := coalesce(o.metadata->>'simulation','false')='true';
  IF NOT simulation THEN
    SELECT max(at) INTO last_finished FROM (
      SELECT greatest(i.completed_at,i.verified_at) at FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN ('delivered','verified')
      UNION ALL SELECT d.published_at FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status IN ('published','live')
    ) completion_events;
  END IF;
  available := public.authority_offer_at(o.starts_at,CASE WHEN o.fulfillment_completed_at IS NULL THEN NULL ELSE greatest(o.fulfillment_completed_at,last_finished) END);
  finished := o.fulfillment_status='completed' AND (simulation OR (
    NOT EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status NOT IN ('delivered','verified','cancelled'))
    AND NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status NOT IN ('published','live','cancelled'))
    AND (EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id) OR EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id))));
  SELECT EXISTS(SELECT 1 FROM public.orders a JOIN public.products p ON p.id=a.product_id WHERE a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority') INTO bought;
  SELECT EXISTS(SELECT 1 FROM public.subscriptions s WHERE s.user_id=uid AND s.environment=o.environment AND s.price_id='authority_monthly' AND s.status IN ('active','trialing','past_due')) INTO entitled;
  RETURN jsonb_build_object('workspace_id',o.id,'available_at',available,'server_now',now(),'visible',bought OR (finished AND available IS NOT NULL AND now()>=available),'purchased',bought,'active',entitled,'simulation',simulation,'can_purchase',NOT simulation AND NOT entitled AND finished AND available IS NOT NULL AND now()>=available);
END $$;