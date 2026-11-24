ALTER TABLE public.referral_accounts
  ADD COLUMN IF NOT EXISTS payout_method text,
  ADD COLUMN IF NOT EXISTS payout_hold_until timestamptz;

CREATE OR REPLACE FUNCTION public.save_referral_payout_detail(_method text, _detail jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE
  _uid uuid := auth.uid();
  _old jsonb;
  _country text; _currency text; _iban text; _swift text; _holder text;
  _street text; _city text; _postal text; _address_country text;
  _name text; _email text;
  _clean jsonb;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.referral_accounts WHERE user_id = _uid) THEN
    RAISE EXCEPTION 'join the program first';
  END IF;
  IF _method NOT IN ('bank', 'wise') THEN RAISE EXCEPTION 'unknown payout method'; END IF;
  IF _detail IS NULL OR jsonb_typeof(_detail) <> 'object' THEN RAISE EXCEPTION 'missing details'; END IF;

  IF _method = 'wise' THEN
    _name := nullif(trim(_detail->>'name'), '');
    _email := lower(nullif(trim(_detail->>'email'), ''));
    IF _name IS NULL OR char_length(_name) > 120 THEN RAISE EXCEPTION 'full name is required'; END IF;
    IF _email IS NULL OR _email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'a valid Wise email is required'; END IF;
    _clean := jsonb_build_object('name', _name, 'email', _email);
  ELSE
    _country := upper(nullif(trim(_detail->>'country'), ''));
    _currency := upper(nullif(trim(_detail->>'currency'), ''));
    _iban := upper(regexp_replace(coalesce(_detail->>'iban', ''), '\s', '', 'g'));
    _swift := upper(regexp_replace(coalesce(_detail->>'swift', ''), '\s', '', 'g'));
    _holder := nullif(trim(_detail->>'holder'), '');
    _street := nullif(trim(_detail->>'street'), '');
    _city := nullif(trim(_detail->>'city'), '');
    _postal := nullif(trim(_detail->>'postal'), '');
    _address_country := upper(nullif(trim(_detail->>'address_country'), ''));
    IF _country IS NULL OR _country !~ '^[A-Z]{2}$' THEN RAISE EXCEPTION 'pick your bank country'; END IF;
    IF _currency IS NULL OR _currency !~ '^[A-Z]{3}$' THEN RAISE EXCEPTION 'pick the account currency'; END IF;
    IF _iban !~ '^[A-Z0-9]{8,34}$' THEN RAISE EXCEPTION 'the IBAN looks wrong'; END IF;
    IF _swift <> '' AND _swift !~ '^[A-Z0-9]{8}([A-Z0-9]{3})?$' THEN RAISE EXCEPTION 'SWIFT/BIC is 8 or 11 letters and digits'; END IF;
    IF _holder IS NULL OR char_length(_holder) > 120 THEN RAISE EXCEPTION 'the account holder name is required'; END IF;
    IF _street IS NULL OR char_length(_street) > 200 THEN RAISE EXCEPTION 'the street address is required'; END IF;
    IF _city IS NULL OR char_length(_city) > 120 THEN RAISE EXCEPTION 'the city is required'; END IF;
    IF _address_country IS NULL OR _address_country !~ '^[A-Z]{2}$' THEN RAISE EXCEPTION 'pick your address country'; END IF;
    _clean := jsonb_build_object(
      'country', _country, 'currency', _currency, 'iban', _iban,
      'swift', nullif(_swift, ''), 'holder', _holder,
      'street', _street, 'city', _city, 'postal', _postal, 'address_country', _address_country
    );
  END IF;

  SELECT payout_detail INTO _old FROM public.referral_accounts WHERE user_id = _uid;

  UPDATE public.referral_accounts SET
    payout_method = _method,
    payout_detail = _clean,
    payout_hold_until = CASE
      WHEN _old IS DISTINCT FROM _clean THEN now() + interval '7 days'
      ELSE payout_hold_until
    END
  WHERE user_id = _uid;

  RETURN jsonb_build_object('ok', true);
END $fn$;

CREATE OR REPLACE FUNCTION public.referral_dashboard()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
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
    'signups', (SELECT count(*) FROM public.referral_attributions WHERE affiliate_user_id = _uid),
    'customers', (SELECT count(DISTINCT referred_user_id) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status <> 'cancelled'),
    'earned_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status <> 'cancelled'),
    'pending_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at > now()),
    'ready_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now()),
    'paid_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_payouts WHERE user_id = _uid AND status = 'paid'),
    'payout_method', _acc.payout_method,
    'payout_summary', _summary,
    'payout_hold_until', _acc.payout_hold_until,
    'payout_detail', CASE WHEN _acc.payout_method IS NULL THEN NULL ELSE _acc.payout_detail END,
    'payouts', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'amount_cents', p.amount_cents, 'status', p.status, 'requested_at', p.requested_at, 'resolved_at', p.resolved_at) ORDER BY p.requested_at DESC), '[]'::jsonb) FROM public.referral_payouts p WHERE p.user_id = _uid)
  );
END $fn$;

CREATE OR REPLACE FUNCTION public.request_referral_payout()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _ready int; _id uuid; _acc public.referral_accounts;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  SELECT * INTO _acc FROM public.referral_accounts WHERE user_id = _uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'join the program first'; END IF;
  IF _acc.payout_method IS NULL THEN RAISE EXCEPTION 'add your payout details first'; END IF;
  IF _acc.payout_hold_until IS NOT NULL AND _acc.payout_hold_until > now() THEN
    RAISE EXCEPTION 'payout details changed recently: the next payout can go out from %', to_char(_acc.payout_hold_until, 'Mon DD, YYYY');
  END IF;
  IF EXISTS (SELECT 1 FROM public.referral_payouts WHERE user_id = _uid AND status = 'requested') THEN
    RAISE EXCEPTION 'a payout request is already open';
  END IF;
  SELECT coalesce(sum(amount_cents), 0) INTO _ready FROM public.referral_commissions
  WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  IF _ready < 10000 THEN RAISE EXCEPTION 'at least $100 must be ready'; END IF;
  INSERT INTO public.referral_payouts (user_id, amount_cents) VALUES (_uid, _ready) RETURNING id INTO _id;
  UPDATE public.referral_commissions SET status = 'ready'
  WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  PERFORM public.notify_staff('referral_payout', 'Payout requested', 'An affiliate requested a payout of $' || round(_ready / 100.0, 2) || ' to ' || coalesce(_acc.payout_method, 'their account') || '.', NULL, '/admin/operations');
  RETURN jsonb_build_object('ok', true, 'payout_id', _id, 'amount_cents', _ready);
END $fn$;