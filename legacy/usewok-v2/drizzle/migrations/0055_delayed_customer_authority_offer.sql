ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS fulfillment_completed_at timestamptz;
COMMENT ON COLUMN public.orders.fulfillment_completed_at IS 'First actual fulfillment completion, immutable after recording; delayed offers never use updated_at.';
CREATE OR REPLACE FUNCTION public.record_order_completion() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.fulfillment_completed_at := CASE WHEN NEW.fulfillment_status = 'completed' THEN now() ELSE NULL END;
  ELSE
    NEW.fulfillment_completed_at := OLD.fulfillment_completed_at;
    IF NEW.fulfillment_status = 'completed' AND OLD.fulfillment_status IS DISTINCT FROM 'completed' AND OLD.fulfillment_completed_at IS NULL THEN NEW.fulfillment_completed_at := now(); END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER orders_record_completion BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.record_order_completion();
UPDATE public.orders SET fulfillment_completed_at = now() WHERE fulfillment_status = 'completed' AND fulfillment_completed_at IS NULL;
CREATE OR REPLACE FUNCTION public.authority_offer_at(_starts_at timestamptz, _completed_at timestamptz) RETURNS timestamptz LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN _starts_at IS NULL OR _completed_at IS NULL THEN NULL ELSE greatest(_starts_at + interval '240 hours', _completed_at) + interval '20 hours' END;
$$;
REVOKE ALL ON FUNCTION public.authority_offer_at(timestamptz,timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.authority_offer_at(timestamptz,timestamptz) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.resolve_authority_offer(_workspace_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); o record; bought boolean; available timestamptz; entitled boolean; simulation boolean;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('visible',false); END IF;
  SELECT ord.*, p.code INTO o FROM public.orders ord JOIN public.products p ON p.id=ord.product_id
  WHERE ord.customer_id=uid AND ord.status='paid' AND ord.archived_at IS NULL AND p.code='growth'
    AND (_workspace_id IS NULL OR ord.id=_workspace_id)
  ORDER BY ord.purchased_at DESC NULLS LAST, ord.created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN jsonb_build_object('visible',false); END IF;
  simulation := coalesce(o.metadata->>'simulation','false')='true';
  available := public.authority_offer_at(o.starts_at,o.fulfillment_completed_at);
  SELECT EXISTS(SELECT 1 FROM public.orders a JOIN public.products p ON p.id=a.product_id WHERE a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority') INTO bought;
  SELECT EXISTS(SELECT 1 FROM public.subscriptions s WHERE s.user_id=uid AND s.environment=o.environment AND s.price_id='authority_monthly' AND s.status IN ('active','trialing','past_due')) INTO entitled;
  RETURN jsonb_build_object('workspace_id',o.id,'available_at',available,'server_now',now(),'visible',bought OR (o.fulfillment_status='completed' AND available IS NOT NULL AND now()>=available),'purchased',bought,'active',entitled,'simulation',simulation,'can_purchase',NOT simulation AND NOT entitled AND o.fulfillment_status='completed' AND available IS NOT NULL AND now()>=available);
END $$;
REVOKE ALL ON FUNCTION public.resolve_authority_offer(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.resolve_authority_offer(uuid) TO authenticated, service_role;