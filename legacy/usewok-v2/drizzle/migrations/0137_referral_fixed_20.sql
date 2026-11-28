CREATE OR REPLACE FUNCTION public.record_referral_commission(_user_id uuid, _session_id text, _amount_cents bigint, _currency text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _aff uuid; _flagged boolean;
BEGIN
  SELECT affiliate_user_id, flagged INTO _aff, _flagged FROM public.referral_attributions WHERE referred_user_id = _user_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', true, 'referred', false); END IF;
  IF coalesce(_amount_cents, 0) <= 0 THEN RETURN jsonb_build_object('ok', true, 'referred', true, 'commission', 0); END IF;
  -- Fixed $20 per verified paid purchase (never more than the amount paid), ready after 60 days.
  INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, currency, status, eligible_at)
  VALUES (_aff, _user_id, _session_id, least(2000, _amount_cents)::int, lower(coalesce(_currency, 'usd')),
    CASE WHEN _flagged THEN 'held' ELSE 'pending' END, now() + interval '60 days')
  ON CONFLICT (stripe_session_id) DO NOTHING;
  IF _flagged THEN
    PERFORM public.notify_staff('referral_fraud', 'Referral commission held', 'A flagged referral produced a held commission. Review it in the fraud board.', NULL, '/admin/operations');
  END IF;
  RETURN jsonb_build_object('ok', true, 'referred', true, 'held', coalesce(_flagged, false));
END $function$;