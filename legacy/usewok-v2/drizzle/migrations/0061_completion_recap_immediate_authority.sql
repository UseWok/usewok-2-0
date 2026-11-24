ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS completion_recap_seen_at timestamptz;
CREATE OR REPLACE FUNCTION public.authority_offer_at(_starts_at timestamptz, _completed_at timestamptz) RETURNS timestamptz LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE WHEN _starts_at IS NULL OR _completed_at IS NULL THEN NULL ELSE greatest(_starts_at+interval '240 hours',_completed_at) END $$;
CREATE OR REPLACE FUNCTION public.guard_completion_recap() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='INSERT' THEN NEW.completion_recap_seen_at:=NULL;
 ELSIF current_setting('app.completion_recap',true) IS DISTINCT FROM 'acknowledge' AND NOT (current_setting('app.authority_simulation',true)='on' AND public.is_staff(auth.uid()) AND OLD.customer_id=auth.uid() AND coalesce(OLD.metadata->>'simulation','false')='true') THEN NEW.completion_recap_seen_at:=OLD.completion_recap_seen_at;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER protect_completion_recap BEFORE INSERT OR UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_completion_recap();
CREATE OR REPLACE FUNCTION public.resolve_authority_offer(_workspace_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); o record; bought boolean; available timestamptz; entitled boolean; simulation boolean; finished boolean; ready boolean; last_finished timestamptz; counts jsonb;
BEGIN
 IF uid IS NULL THEN RETURN jsonb_build_object('visible',false); END IF;
 SELECT ord.*,p.code INTO o FROM public.orders ord JOIN public.products p ON p.id=ord.product_id WHERE ord.customer_id=uid AND ord.status='paid' AND ord.archived_at IS NULL AND p.code='growth' AND (_workspace_id IS NULL OR ord.id=_workspace_id) ORDER BY ord.purchased_at DESC NULLS LAST,ord.created_at DESC LIMIT 1;
 IF NOT FOUND THEN RETURN jsonb_build_object('visible',false); END IF;
 simulation:=coalesce(o.metadata->>'simulation','false')='true';
 IF NOT simulation THEN
  SELECT max(at) INTO last_finished FROM (SELECT greatest(i.completed_at,i.verified_at) at FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status IN ('delivered','verified') UNION ALL SELECT d.published_at FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status IN ('published','live')) events;
 END IF;
 available:=public.authority_offer_at(o.starts_at,CASE WHEN o.fulfillment_completed_at IS NULL THEN NULL ELSE greatest(o.fulfillment_completed_at,last_finished) END);
 finished:=o.fulfillment_status='completed' AND (simulation OR (NOT EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.status NOT IN ('delivered','verified','cancelled')) AND NOT EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id AND d.status NOT IN ('published','live','cancelled')) AND (EXISTS(SELECT 1 FROM public.order_delivery_items i WHERE i.order_id=o.id) OR EXISTS(SELECT 1 FROM public.deliverables d WHERE d.workspace_id=o.id))));
 ready:=finished AND available IS NOT NULL AND now()>=available;
 SELECT EXISTS(SELECT 1 FROM public.orders a JOIN public.products p ON p.id=a.product_id WHERE a.customer_id=uid AND a.status='paid' AND a.archived_at IS NULL AND a.environment=o.environment AND p.code='authority') INTO bought;
 SELECT EXISTS(SELECT 1 FROM public.subscriptions s WHERE s.user_id=uid AND s.environment=o.environment AND s.price_id='authority_monthly' AND ((s.status IN ('active','trialing','past_due') AND (s.current_period_end IS NULL OR s.current_period_end>now())) OR (s.status='canceled' AND s.current_period_end>now()))) INTO entitled;
 SELECT coalesce(jsonb_agg(jsonb_build_object('type',kind,'quantity',qty) ORDER BY kind),'[]'::jsonb) INTO counts FROM (SELECT kind,count(*) qty FROM (SELECT d.type kind FROM public.deliverables d WHERE d.workspace_id=o.id AND d.customer_visible AND d.status IN ('published','live') UNION ALL SELECT 'directory_submission' FROM public.order_delivery_items i WHERE i.order_id=o.id AND i.customer_visible AND i.status IN ('delivered','verified')) completed GROUP BY kind) grouped;
 RETURN jsonb_build_object('workspace_id',o.id,'available_at',available,'server_now',now(),'recap_pending',ready AND o.completion_recap_seen_at IS NULL AND NOT bought,'recap_seen_at',o.completion_recap_seen_at,'completed_counts',CASE WHEN ready THEN counts ELSE '[]'::jsonb END,'visible',bought OR (ready AND o.completion_recap_seen_at IS NOT NULL),'purchased',bought,'active',entitled,'simulation',simulation,'can_purchase',NOT simulation AND NOT entitled AND ready AND o.completion_recap_seen_at IS NOT NULL);
END $$;
CREATE OR REPLACE FUNCTION public.acknowledge_completion_recap(_workspace_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE offer jsonb;
BEGIN
 offer:=public.resolve_authority_offer(_workspace_id);
 IF offer->>'workspace_id' IS DISTINCT FROM _workspace_id::text OR NOT coalesce((offer->>'recap_pending')::boolean,false) AND offer->>'recap_seen_at' IS NULL THEN RAISE EXCEPTION 'No completed campaign recap available' USING ERRCODE='42501'; END IF;
 PERFORM set_config('app.completion_recap','acknowledge',true);
 UPDATE public.orders SET completion_recap_seen_at=coalesce(completion_recap_seen_at,now()) WHERE id=_workspace_id AND customer_id=auth.uid();
 RETURN public.resolve_authority_offer(_workspace_id);
END $$;
CREATE OR REPLACE FUNCTION public.preview_authority_simulation(_order_id uuid,_stage text DEFAULT 'available') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE st timestamptz;
BEGIN
 IF NOT public.is_staff(auth.uid()) OR NOT EXISTS(SELECT 1 FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND archived_at IS NULL AND coalesce(metadata->>'simulation','false')='true') THEN RAISE EXCEPTION 'Simulation only'; END IF;
 IF _stage NOT IN ('waiting','available') THEN RAISE EXCEPTION 'Invalid stage'; END IF;
 st:=CASE WHEN _stage='waiting' THEN now()-interval '239 hours' ELSE now()-interval '240 hours 1 minute' END;
 PERFORM set_config('app.authority_simulation','on',true);
 UPDATE public.orders SET starts_at=st,ends_at=st+interval '240 hours',fulfillment_status='completed',fulfillment_completed_at=now(),completion_recap_seen_at=NULL WHERE id=_order_id;
 RETURN public.resolve_authority_offer(_order_id);
END $$;
REVOKE ALL ON FUNCTION public.acknowledge_completion_recap(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.acknowledge_completion_recap(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.resolve_authority_offer(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.resolve_authority_offer(uuid) TO authenticated;