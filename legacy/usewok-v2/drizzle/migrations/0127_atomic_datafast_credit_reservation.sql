ALTER TABLE public.client_addon_deliveries ADD COLUMN IF NOT EXISTS claim_token uuid;
ALTER TABLE public.client_addon_deliveries ADD COLUMN IF NOT EXISTS claim_lease_until timestamptz;
CREATE OR REPLACE FUNCTION public.reserve_datafast_credit(_order_id uuid,_user_id uuid,_token uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; d record; cents integer;
BEGIN
 SELECT o1.*,p.code INTO o FROM public.orders o1 JOIN public.products p ON p.id=o1.product_id WHERE o1.id=_order_id AND o1.customer_id=_user_id AND o1.status='paid' AND o1.archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Owned paid workspace required'; END IF;
 cents:=CASE o.code WHEN 'all_in' THEN 900 WHEN 'all-in' THEN 900 WHEN 'bundle' THEN 1900 ELSE NULL END;
 IF cents IS NULL THEN RAISE EXCEPTION 'This pack has no DataFast credit'; END IF;
 INSERT INTO public.client_addon_deliveries(order_id,addon,status,payload) VALUES(_order_id,'datafast','preparing','{}'::jsonb) ON CONFLICT(order_id,addon) DO NOTHING;
 SELECT * INTO d FROM public.client_addon_deliveries WHERE order_id=_order_id AND addon='datafast' FOR UPDATE;
 IF d.status='claimed' THEN RETURN jsonb_build_object('already_claimed',true,'refund_id',d.stripe_refund_id); END IF;
 IF d.payload->>'activated_at' IS NOT NULL THEN RAISE EXCEPTION 'Your DataFast month has already been activated'; END IF;
 IF o.purchased_at IS NULL OR o.purchased_at+interval '30 days'<=now() THEN RAISE EXCEPTION 'The 30-day claim window has ended'; END IF;
 IF o.payment_source<>'stripe' OR o.stripe_payment_intent_id IS NULL THEN RAISE EXCEPTION 'No Stripe payment to refund'; END IF;
 IF d.claim_token IS NOT NULL AND d.claim_lease_until>now() THEN RAISE EXCEPTION 'Your claim is processing. Please try again shortly'; END IF;
 UPDATE public.client_addon_deliveries SET claim_token=_token,claim_lease_until=now()+interval '2 minutes',status='claiming',claim_amount_cents=cents,claim_deadline=o.purchased_at+interval '30 days',updated_at=now() WHERE id=d.id;
 RETURN jsonb_build_object('reserved',true,'claim_amount_cents',cents);
END $$;
REVOKE ALL ON FUNCTION public.reserve_datafast_credit(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_datafast_credit(uuid,uuid,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.finish_datafast_credit(_order_id uuid,_token uuid,_refund_id text,_succeeded boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF _refund_id IS NULL OR trim(_refund_id)='' THEN RAISE EXCEPTION 'Stripe receipt required'; END IF;
 UPDATE public.client_addon_deliveries SET status=CASE WHEN _succeeded THEN 'claimed' ELSE 'claim_pending' END,stripe_refund_id=_refund_id,claimed_at=coalesce(claimed_at,now()),claim_token=NULL,claim_lease_until=NULL,updated_at=now() WHERE order_id=_order_id AND addon='datafast' AND claim_token=_token;
 IF NOT FOUND THEN RAISE EXCEPTION 'Claim reservation changed. Retry to recover the Stripe receipt'; END IF;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.finish_datafast_credit(uuid,uuid,text,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_datafast_credit(uuid,uuid,text,boolean) TO service_role;
CREATE OR REPLACE FUNCTION public.guard_datafast_claim_receipt() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF OLD.addon='datafast' AND (OLD.status IN ('claimed','claiming','claim_pending') OR OLD.payload->>'activated_at' IS NOT NULL) AND NEW.status IN ('preparing','delivered') THEN RAISE EXCEPTION 'DataFast credit already claimed or processing, or month activated'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_datafast_claim_receipt BEFORE UPDATE ON public.client_addon_deliveries FOR EACH ROW EXECUTE FUNCTION public.guard_datafast_claim_receipt();