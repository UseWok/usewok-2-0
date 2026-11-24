CREATE TABLE IF NOT EXISTS public.wise_signing_keys (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  private_pem text NOT NULL,
  public_pem text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.wise_signing_keys FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.wise_signing_keys TO service_role;
ALTER TABLE public.wise_signing_keys ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.referral_payouts ADD COLUMN IF NOT EXISTS wise_transfer_id bigint;

CREATE OR REPLACE FUNCTION public.system_mark_referral_payout_sent(_payout_id uuid, _transfer_id bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _p public.referral_payouts;
BEGIN
  SELECT * INTO _p FROM public.referral_payouts WHERE id = _payout_id FOR UPDATE;
  IF NOT FOUND OR _p.status <> 'requested' THEN RETURN jsonb_build_object('ok', false); END IF;
  UPDATE public.referral_payouts SET status = 'paid', reference = 'Wise ' || _transfer_id, wise_transfer_id = _transfer_id, resolved_at = now() WHERE id = _p.id;
  UPDATE public.referral_commissions SET status = 'paid', updated_at = now() WHERE payout_id = _p.id AND status = 'ready';
  INSERT INTO public.notifications (user_id, type, title, body, target_url)
  VALUES (_p.user_id, 'referral_payout_paid', 'Affiliate payout sent', '$' || round(_p.amount_cents / 100.0, 2) || ' is on its way to your account.', '/app/referral');
  INSERT INTO public.audit_logs (actor_id, actor_type, action, entity_type, entity_id, after_data)
  VALUES (NULL, 'system', 'referral_payout_paid', 'referral_payouts', _p.id::text, jsonb_build_object('amount_cents', _p.amount_cents, 'wise_transfer_id', _transfer_id));
  RETURN jsonb_build_object('ok', true);
END $fn$;
REVOKE ALL ON FUNCTION public.system_mark_referral_payout_sent(uuid, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.system_mark_referral_payout_sent(uuid, bigint) TO service_role;