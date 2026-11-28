CREATE OR REPLACE FUNCTION public.referral_code_base(_name text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $fn$
  SELECT CASE WHEN length(code) < 2 THEN 'member' ELSE code END
  FROM (SELECT trim(both '-' from left(trim(both '-' from regexp_replace(
    lower(translate(coalesce(_name, ''), 'ÀÁÂÃÄÅàáâãäåÇçÈÉÊËèéêëÌÍÎÏìíîïÑñÒÓÔÕÖòóôõöÙÚÛÜùúûüÝŸýÿ', 'AAAAAAaaaaaaCcEEEEeeeeIIIIiiiiNnOOOOOoooooUUUUuuuuYYyy')),
    '[^a-z0-9-]+', '-', 'g')), 40)) AS code) s;
$fn$;
REVOKE ALL ON FUNCTION public.referral_code_base(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.referral_code_base(text) TO service_role;

CREATE OR REPLACE FUNCTION public.join_referral_program(_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE
  _uid uuid := auth.uid(); _email text; _name text; _base text; _final text; _existing text; _n int := 0;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('referral-join:' || _uid::text, 0));
  SELECT code INTO _existing FROM public.referral_accounts WHERE user_id = _uid;
  IF FOUND THEN RETURN jsonb_build_object('ok', true, 'code', _existing); END IF;
  SELECT email INTO _email FROM auth.users WHERE id = _uid;
  IF _email IS NULL THEN RAISE EXCEPTION 'account not found'; END IF;
  IF public.is_disposable_email(_email) THEN RAISE EXCEPTION 'disposable email not allowed'; END IF;
  SELECT display_name INTO _name FROM public.profiles WHERE id = _uid;
  _base := public.referral_code_base(coalesce(nullif(trim(_code), ''), nullif(trim(_name), ''), split_part(_email, '@', 1)));
  LOOP
    _final := CASE WHEN _n = 0 THEN _base ELSE left(_base, 40 - length(_n::text) - 1) || '-' || _n END;
    INSERT INTO public.referral_accounts(user_id, code) VALUES (_uid, _final) ON CONFLICT DO NOTHING;
    IF FOUND THEN RETURN jsonb_build_object('ok', true, 'code', _final); END IF;
    SELECT code INTO _existing FROM public.referral_accounts WHERE user_id = _uid;
    IF FOUND THEN RETURN jsonb_build_object('ok', true, 'code', _existing); END IF;
    _n := _n + 1;
    IF _n > 10000 THEN RAISE EXCEPTION 'choose another referral code'; END IF;
  END LOOP;
END $fn$;
REVOKE ALL ON FUNCTION public.join_referral_program(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_referral_program(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.referral_dashboard()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE
  _uid uuid := auth.uid(); _acc public.referral_accounts; _summary text; _suggested text;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT * INTO _acc FROM public.referral_accounts WHERE user_id = _uid;
  IF NOT FOUND THEN
    SELECT public.referral_code_base(coalesce(nullif(trim(p.display_name), ''), split_part(u.email, '@', 1))) INTO _suggested
    FROM auth.users u LEFT JOIN public.profiles p ON p.id = u.id WHERE u.id = _uid;
    RETURN jsonb_build_object('joined', false, 'suggested_code', coalesce(_suggested, 'member'), 'payout_minimum_cents', 5000);
  END IF;
  _summary := CASE
    WHEN _acc.payout_method = 'wise' THEN 'Wise account, ' || (_acc.payout_detail->>'email')
    WHEN _acc.payout_method = 'bank' THEN 'Bank account, ' || left(_acc.payout_detail->>'iban', 4) || ' ... ' || right(_acc.payout_detail->>'iban', 4)
    ELSE NULL END;
  RETURN jsonb_build_object(
    'joined', true, 'code', _acc.code, 'payout_minimum_cents', 5000,
    'clicks_30d', (SELECT count(*) FROM public.referral_clicks WHERE code = _acc.code AND created_at > now() - interval '30 days'),
    'clicks_total', (SELECT count(*) FROM public.referral_clicks WHERE code = _acc.code),
    'clicks_daily', (WITH counts AS (
      SELECT (c.created_at AT TIME ZONE 'UTC')::date AS day, count(*) AS clicks
      FROM public.referral_clicks c WHERE c.code = _acc.code
        AND c.created_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - interval '29 days'
      GROUP BY 1
    ), days AS (
      SELECT (now() AT TIME ZONE 'UTC')::date - i AS day FROM generate_series(29, 0, -1) i
    ) SELECT jsonb_agg(jsonb_build_object('day', d.day, 'clicks', coalesce(c.clicks, 0)) ORDER BY d.day)
      FROM days d LEFT JOIN counts c USING(day)),
    'signups', (SELECT count(*) FROM public.referral_attributions WHERE affiliate_user_id = _uid),
    'customers', (SELECT count(DISTINCT referred_user_id) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status <> 'cancelled'),
    'earned_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status <> 'cancelled'),
    'pending_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at > now()),
    'ready_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now()),
    'paid_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_payouts WHERE user_id = _uid AND status = 'paid'),
    'commissions', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'amount_cents', c.amount_cents, 'status', c.status, 'created_at', c.created_at, 'eligible_at', c.eligible_at) ORDER BY c.created_at DESC), '[]'::jsonb) FROM (SELECT * FROM public.referral_commissions WHERE affiliate_user_id = _uid ORDER BY created_at DESC LIMIT 50) c),
    'payout_method', _acc.payout_method, 'payout_summary', _summary, 'payout_hold_until', _acc.payout_hold_until,
    'payout_detail', CASE WHEN _acc.payout_method IS NULL THEN NULL ELSE _acc.payout_detail END,
    'payouts', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'amount_cents', p.amount_cents, 'status', p.status, 'requested_at', p.requested_at, 'resolved_at', p.resolved_at) ORDER BY p.requested_at DESC), '[]'::jsonb) FROM (SELECT * FROM public.referral_payouts WHERE user_id = _uid ORDER BY requested_at DESC LIMIT 50) p)
  );
END $fn$;
REVOKE ALL ON FUNCTION public.referral_dashboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.referral_dashboard() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.request_referral_payout()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _ready int; _id uuid; _acc public.referral_accounts;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT * INTO _acc FROM public.referral_accounts WHERE user_id = _uid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'join the program first'; END IF;
  IF _acc.payout_method IS NULL THEN RAISE EXCEPTION 'add your payout details first'; END IF;
  IF _acc.payout_hold_until IS NOT NULL AND _acc.payout_hold_until > now() THEN
    RAISE EXCEPTION 'payout details changed recently: the next payout can go out from %', to_char(_acc.payout_hold_until, 'Mon DD, YYYY');
  END IF;
  IF EXISTS (SELECT 1 FROM public.referral_payouts WHERE user_id = _uid AND status = 'requested') THEN
    RAISE EXCEPTION 'a payout request is already open';
  END IF;
  PERFORM 1 FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now() FOR UPDATE;
  SELECT coalesce(sum(amount_cents), 0) INTO _ready FROM public.referral_commissions
    WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  IF _ready < 5000 THEN RAISE EXCEPTION 'at least $50 must be ready'; END IF;
  INSERT INTO public.referral_payouts(user_id, amount_cents) VALUES (_uid, _ready) RETURNING id INTO _id;
  UPDATE public.referral_commissions SET status = 'ready'
    WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  PERFORM public.notify_staff('referral_payout', 'Payout requested', 'An affiliate requested a payout of $' || round(_ready / 100.0, 2) || ' to ' || coalesce(_acc.payout_method, 'their account') || '.', NULL, '/admin/operations');
  RETURN jsonb_build_object('ok', true, 'payout_id', _id, 'amount_cents', _ready);
END $fn$;
REVOKE ALL ON FUNCTION public.request_referral_payout() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_referral_payout() TO authenticated, service_role;