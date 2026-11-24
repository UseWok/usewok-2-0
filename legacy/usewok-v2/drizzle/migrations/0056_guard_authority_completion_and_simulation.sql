CREATE OR REPLACE FUNCTION public.record_order_completion() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN NEW.fulfillment_completed_at := CASE WHEN NEW.fulfillment_status = 'completed' THEN now() ELSE NULL END;
  ELSIF coalesce(OLD.metadata->>'simulation','false')='true' AND OLD.customer_id=auth.uid() AND public.is_staff(auth.uid()) AND current_setting('app.authority_simulation',true)='on' THEN RETURN NEW;
  ELSE
    NEW.fulfillment_completed_at := OLD.fulfillment_completed_at;
    IF NEW.fulfillment_status='completed' AND OLD.fulfillment_completed_at IS NULL THEN NEW.fulfillment_completed_at := now(); END IF;
  END IF;
  RETURN NEW;
END $$;
UPDATE public.orders SET fulfillment_completed_at=now() WHERE fulfillment_status='completed' AND fulfillment_completed_at IS NULL;
CREATE OR REPLACE FUNCTION public.resolve_authority_offer(_workspace_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); o record; bought boolean; available timestamptz; entitled boolean; simulation boolean; finished boolean;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('visible',false); END IF;
  SELECT ord.*, p.code INTO o FROM public.orders ord JOIN public.products p ON p.id=ord.product_id
  WHERE ord.customer_id=uid AND ord.status='paid' AND ord.archived_at IS NULL AND p.code='growth' AND (_workspace_id IS NULL OR ord.id=_workspace_id)
  ORDER BY ord.purchased_at DESC NULLS LAST, ord.created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN jsonb_build_object('visible',false); END IF;
  simulation := coalesce(o.metadata->>'simulation','false')='true';
  available := public.authority_offer_at(o.starts_at,o.fulfillment_completed_at);
  finished := o.fulfillment_status='completed' AND (simulation OR (
    NOT EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status NOT IN ('delivered','verified','cancelled'))
    AND NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status NOT IN ('published','live','cancelled'))
    AND (EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id) OR EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id))));
  SELECT EXISTS(SELECT 1 FROM public.orders a JOIN public.products p ON p.id=a.product_id WHERE a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority') INTO bought;
  SELECT EXISTS(SELECT 1 FROM public.subscriptions s WHERE s.user_id=uid AND s.environment=o.environment AND s.price_id='authority_monthly' AND s.status IN ('active','trialing','past_due')) INTO entitled;
  RETURN jsonb_build_object('workspace_id',o.id,'available_at',available,'server_now',now(),'visible',bought OR (finished AND available IS NOT NULL AND now()>=available),'purchased',bought,'active',entitled,'simulation',simulation,'can_purchase',NOT simulation AND NOT entitled AND finished AND available IS NOT NULL AND now()>=available);
END $$;
CREATE OR REPLACE FUNCTION public.preview_authority_simulation(_order_id uuid, _stage text DEFAULT 'available') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE st timestamptz; completed timestamptz;
BEGIN
  IF NOT public.is_staff(auth.uid()) OR NOT EXISTS(SELECT 1 FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND archived_at IS NULL AND coalesce(metadata->>'simulation','false')='true') THEN RAISE EXCEPTION 'Simulation only'; END IF;
  IF _stage NOT IN ('waiting','available') THEN RAISE EXCEPTION 'Invalid stage'; END IF;
  st := now()-interval '261 hours'; completed := CASE WHEN _stage='waiting' THEN now()-interval '19 hours' ELSE now()-interval '21 hours' END;
  PERFORM set_config('app.authority_simulation','on',true);
  UPDATE public.orders SET starts_at=st,ends_at=st+interval '240 hours',fulfillment_status='completed',fulfillment_completed_at=completed WHERE id=_order_id;
  RETURN public.resolve_authority_offer(_order_id);
END $$;
REVOKE ALL ON FUNCTION public.preview_authority_simulation(uuid,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.preview_authority_simulation(uuid,text) TO authenticated;
