CREATE OR REPLACE FUNCTION public.reserve_datafast_credit(_order_id uuid,_user_id uuid,_token uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; d record; cents integer;
BEGIN
 SELECT o1.*,p.code INTO o FROM public.orders o1 JOIN public.products p ON p.id=o1.product_id WHERE o1.id=_order_id AND o1.customer_id=_user_id AND o1.status='paid' AND o1.archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Owned paid workspace required'; END IF;
 cents:=CASE o.code WHEN 'allin' THEN 900 WHEN 'bundle' THEN 1900 ELSE NULL END;
 IF cents IS NULL THEN RAISE EXCEPTION 'This pack has no DataFast credit'; END IF;
 INSERT INTO public.client_addon_deliveries(order_id,addon,status,payload) VALUES(_order_id,'datafast','preparing','{}'::jsonb) ON CONFLICT(order_id,addon) DO NOTHING;
 SELECT * INTO d FROM public.client_addon_deliveries WHERE order_id=_order_id AND addon='datafast' FOR UPDATE;
 IF d.status='claimed' THEN RETURN jsonb_build_object('already_claimed',true,'refund_id',d.stripe_refund_id); END IF;
 IF d.payload->>'activated_at' IS NOT NULL THEN RAISE EXCEPTION 'Your DataFast month has already been activated'; END IF;
 IF d.stripe_refund_id IS NULL AND (o.purchased_at IS NULL OR o.purchased_at+interval '30 days'<=now()) THEN RAISE EXCEPTION 'The 30-day claim window has ended'; END IF;
 IF o.payment_source<>'stripe' OR o.stripe_payment_intent_id IS NULL THEN RAISE EXCEPTION 'No Stripe payment to refund'; END IF;
 IF d.claim_token IS NOT NULL AND d.claim_lease_until>now() THEN RAISE EXCEPTION 'Your claim is processing. Please try again shortly'; END IF;
 UPDATE public.client_addon_deliveries SET claim_token=_token,claim_lease_until=now()+interval '2 minutes',status='claiming',claim_amount_cents=cents,claim_deadline=o.purchased_at+interval '30 days',updated_at=now() WHERE id=d.id;
 RETURN jsonb_build_object('reserved',true,'claim_amount_cents',cents);
END $$;
REVOKE ALL ON FUNCTION public.reserve_datafast_credit(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_datafast_credit(uuid,uuid,uuid) TO service_role;