CREATE OR REPLACE FUNCTION public.referral_dashboard()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _acc public.referral_accounts;
  _summary text;
BEGIN
  SELECT * INTO _acc FROM public.referral_accounts WHERE user_id = _uid;
  IF NOT FOUND THEN RETURN jsonb_build_object('joined', false); END IF;
  _summary := CASE
    WHEN _acc.payout_method = 'wise' THEN 'Wise account, ' || (_acc.payout_detail->>'email')
    WHEN _acc.payout_method = 'bank' THEN 'Bank account, ' || left(_acc.payout_detail->>'iban', 4) || ' ... ' || right(_acc.payout_detail->>'iban', 4)
    ELSE NULL
  END;
  RETURN jsonb_build_object(
    'joined', true,
    'code', _acc.code,
    'clicks_30d', (SELECT count(*) FROM public.referral_clicks WHERE code = _acc.code AND created_at > now() - interval '30 days'),
    'clicks_total', (SELECT count(*) FROM public.referral_clicks WHERE code = _acc.code),
    'clicks_daily', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'clicks', (SELECT count(*) FROM public.referral_clicks c WHERE c.code = _acc.code AND c.created_at >= d.day AND c.created_at < d.day + interval '1 day')) ORDER BY d.day), '[]'::jsonb) FROM generate_series((current_date - 29)::timestamptz, current_date::timestamptz, interval '1 day') AS d(day)),
    'referrers', (SELECT coalesce(jsonb_agg(jsonb_build_object('host', r.host, 'clicks', r.n) ORDER BY r.n DESC, r.host), '[]'::jsonb) FROM (SELECT referrer_host AS host, count(*) AS n FROM public.referral_clicks WHERE code = _acc.code AND created_at > now() - interval '30 days' AND coalesce(referrer_host, '') <> '' GROUP BY referrer_host ORDER BY count(*) DESC LIMIT 8) r),
    'signups', (SELECT count(*) FROM public.referral_attributions WHERE affiliate_user_id = _uid),
    'customers', (SELECT count(DISTINCT referred_user_id) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status NOT IN ('cancelled', 'held')),
    'earned_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status NOT IN ('cancelled', 'held')),
    'held_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'held'),
    'pending_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at > now()),
    'ready_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now()),
    'paid_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_payouts WHERE user_id = _uid AND status = 'paid'),
    'commissions', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'amount_cents', c.amount_cents, 'status', c.status, 'created_at', c.created_at, 'eligible_at', c.eligible_at) ORDER BY c.created_at DESC), '[]'::jsonb) FROM (SELECT * FROM public.referral_commissions WHERE affiliate_user_id = _uid ORDER BY created_at DESC LIMIT 50) c),
    'payout_method', _acc.payout_method,
    'payout_summary', _summary,
    'payout_hold_until', _acc.payout_hold_until,
    'payout_detail', CASE WHEN _acc.payout_method IS NULL THEN NULL ELSE _acc.payout_detail END,
    'payouts', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'amount_cents', p.amount_cents, 'status', p.status, 'requested_at', p.requested_at, 'resolved_at', p.resolved_at) ORDER BY p.requested_at DESC), '[]'::jsonb) FROM public.referral_payouts p WHERE p.user_id = _uid)
  );
END $function$;