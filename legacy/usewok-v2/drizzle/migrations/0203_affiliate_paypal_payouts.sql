COMMENT ON TABLE public.wise_signing_keys IS 'DEPRECATED: Wise auto-send removed, replaced by PayPal Payouts';
COMMENT ON COLUMN public.referral_payouts.wise_transfer_id IS 'DEPRECATED: replaced by paypal_batch_id';
DROP FUNCTION IF EXISTS public.system_mark_referral_payout_sent(uuid, bigint);
ALTER TABLE public.referral_payouts ADD COLUMN IF NOT EXISTS paypal_batch_id text;

CREATE OR REPLACE FUNCTION public.system_mark_referral_payout_sent(_payout_id uuid, _reference text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _p public.referral_payouts;
BEGIN
  SELECT * INTO _p FROM public.referral_payouts WHERE id = _payout_id FOR UPDATE;
  IF NOT FOUND OR _p.status <> 'requested' THEN RETURN jsonb_build_object('ok', false); END IF;
  UPDATE public.referral_payouts SET status = 'paid', reference = left(_reference, 120), resolved_at = now() WHERE id = _p.id;
  UPDATE public.referral_commissions SET status = 'paid', updated_at = now() WHERE payout_id = _p.id AND status = 'ready';
  INSERT INTO public.notifications (user_id, type, title, body, target_url)
  VALUES (_p.user_id, 'referral_payout_paid', 'Affiliate payout sent', '$' || round(_p.amount_cents / 100.0, 2) || ' is on its way to your account.', '/app/referral');
  INSERT INTO public.audit_logs (actor_id, actor_type, action, entity_type, entity_id, after_data)
  VALUES (NULL, 'system', 'referral_payout_paid', 'referral_payouts', _p.id::text, jsonb_build_object('amount_cents', _p.amount_cents, 'reference', _reference));
  RETURN jsonb_build_object('ok', true);
END $fn$;
REVOKE ALL ON FUNCTION public.system_mark_referral_payout_sent(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.system_mark_referral_payout_sent(uuid, text) TO service_role;

DO $do$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('public.save_referral_payout_detail(text, jsonb)'::regprocedure);
  d := replace(d, $q$_method NOT IN ('bank', 'wise')$q$, $q$_method NOT IN ('bank', 'wise', 'paypal')$q$);
  d := replace(d, $q$IF _method = 'wise' THEN$q$, $q$IF _method IN ('wise', 'paypal') THEN$q$);
  d := replace(d, 'a valid Wise email is required', 'a valid email is required');
  EXECUTE d;
  d := pg_get_functiondef('public.referral_dashboard()'::regprocedure);
  d := replace(d, $q$WHEN _acc.payout_method = 'wise' THEN$q$, $q$WHEN _acc.payout_method = 'paypal' THEN 'PayPal account, ' || (_acc.payout_detail->>'email')
    WHEN _acc.payout_method = 'wise' THEN$q$);
  EXECUTE d;
END $do$;