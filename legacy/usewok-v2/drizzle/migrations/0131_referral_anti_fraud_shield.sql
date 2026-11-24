-- Anti-fraud shield for the referral program: normalized-email self-referral detection,
-- shared-IP flagging, velocity signals, held commissions and staff review.

-- Normalized email hash: strips +tags and Gmail dots so jean+1@gmail.com and j.e.a.n@gmail.com match jean@gmail.com.
CREATE OR REPLACE FUNCTION public.normalized_email_hash(_email text)
RETURNS text LANGUAGE plpgsql STABLE SET search_path TO 'public' AS $fn$
DECLARE _local text; _domain text;
BEGIN
  IF _email IS NULL OR position('@' IN _email) = 0 THEN RETURN NULL; END IF;
  _local := split_part(lower(_email), '@', 1);
  _domain := split_part(lower(_email), '@', 2);
  _local := split_part(_local, '+', 1);
  IF _domain IN ('gmail.com', 'googlemail.com') THEN _local := replace(_local, '.', ''); _domain := 'gmail.com'; END IF;
  RETURN encode(extensions.digest(_local || '@' || _domain, 'sha256'), 'hex');
END $fn$;
REVOKE ALL ON FUNCTION public.normalized_email_hash(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.normalized_email_hash(text) TO service_role;

ALTER TABLE public.referral_accounts ADD COLUMN join_ip_hash text;
ALTER TABLE public.referral_attributions ADD COLUMN email_norm_hash text;
ALTER TABLE public.referral_attributions ADD COLUMN flagged boolean NOT NULL DEFAULT false;

CREATE TABLE public.referral_fraud_signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  signal_type text NOT NULL,
  affiliate_user_id uuid,
  referred_user_id uuid,
  code text,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX referral_fraud_signals_affiliate ON public.referral_fraud_signals (affiliate_user_id, resolved_at);
GRANT SELECT ON public.referral_fraud_signals TO authenticated;
GRANT ALL ON public.referral_fraud_signals TO service_role;
ALTER TABLE public.referral_fraud_signals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read fraud signals" ON public.referral_fraud_signals FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- Records one signal per type/affiliate/referred per 24h, so repeats never flood the board.
CREATE OR REPLACE FUNCTION public.record_fraud_signal(_type text, _aff uuid, _referred uuid, _code text, _detail jsonb DEFAULT '{}'::jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF EXISTS (SELECT 1 FROM public.referral_fraud_signals
    WHERE signal_type = _type AND affiliate_user_id IS NOT DISTINCT FROM _aff
      AND referred_user_id IS NOT DISTINCT FROM _referred AND created_at > now() - interval '24 hours') THEN RETURN; END IF;
  INSERT INTO public.referral_fraud_signals (signal_type, affiliate_user_id, referred_user_id, code, detail)
  VALUES (_type, _aff, _referred, _code, coalesce(_detail, '{}'::jsonb));
END $fn$;
REVOKE ALL ON FUNCTION public.record_fraud_signal(text, uuid, uuid, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_fraud_signal(text, uuid, uuid, text, jsonb) TO service_role;

-- Join: same as before, plus the join IP hash stored for later comparison.
CREATE OR REPLACE FUNCTION public.join_referral_program(_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE
  _uid uuid := auth.uid(); _email text; _name text; _base text; _final text; _existing text; _n int := 0; _ip text;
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
  _ip := coalesce(current_setting('request.headers', true)::jsonb ->> 'cf-connecting-ip', '');
  LOOP
    _final := CASE WHEN _n = 0 THEN _base ELSE left(_base, 40 - length(_n::text) - 1) || '-' || _n END;
    INSERT INTO public.referral_accounts(user_id, code, join_ip_hash)
    VALUES (_uid, _final, CASE WHEN _ip = '' THEN NULL ELSE encode(extensions.digest(_ip, 'sha256'), 'hex') END)
    ON CONFLICT DO NOTHING;
    IF FOUND THEN RETURN jsonb_build_object('ok', true, 'code', _final); END IF;
    SELECT code INTO _existing FROM public.referral_accounts WHERE user_id = _uid;
    IF FOUND THEN RETURN jsonb_build_object('ok', true, 'code', _existing); END IF;
    _n := _n + 1;
    IF _n > 10000 THEN RAISE EXCEPTION 'choose another referral code'; END IF;
  END LOOP;
END $fn$;
REVOKE ALL ON FUNCTION public.join_referral_program(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_referral_program(text) TO authenticated, service_role;

-- Attribution: hard-blocks normalized-email self-referral, flags shared-IP and repeated-IP patterns.
CREATE OR REPLACE FUNCTION public.attribute_referral(_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE
  _uid uuid := auth.uid(); _email text; _aff uuid; _ip text; _ip_hash text;
  _norm text; _aff_norm text; _aff_join_ip text; _flagged boolean := false;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF EXISTS (SELECT 1 FROM public.referral_attributions WHERE referred_user_id = _uid) THEN
    RETURN jsonb_build_object('ok', true, 'existing', true);
  END IF;
  _code := lower(left(coalesce(_code, ''), 60));
  SELECT user_id INTO _aff FROM public.referral_accounts WHERE code = _code;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'unknown code'); END IF;
  IF _aff = _uid THEN RETURN jsonb_build_object('ok', false, 'reason', 'self-referral'); END IF;
  SELECT email INTO _email FROM auth.users WHERE id = _uid;
  IF public.is_disposable_email(_email) THEN RETURN jsonb_build_object('ok', false, 'reason', 'disposable email'); END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = _aff AND lower(email) = lower(_email)) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'self-referral');
  END IF;
  _norm := public.normalized_email_hash(_email);
  SELECT public.normalized_email_hash(email) INTO _aff_norm FROM auth.users WHERE id = _aff;
  IF _norm IS NOT NULL AND _aff_norm IS NOT NULL AND _norm = _aff_norm THEN
    PERFORM public.record_fraud_signal('normalized_email_match', _aff, _uid, _code);
    RETURN jsonb_build_object('ok', false, 'reason', 'self-referral');
  END IF;
  _ip := coalesce(current_setting('request.headers', true)::jsonb ->> 'cf-connecting-ip', '');
  _ip_hash := CASE WHEN _ip = '' THEN NULL ELSE encode(extensions.digest(_ip, 'sha256'), 'hex') END;
  IF _ip_hash IS NOT NULL THEN
    SELECT join_ip_hash INTO _aff_join_ip FROM public.referral_accounts WHERE user_id = _aff;
    IF _aff_join_ip IS NOT NULL AND _aff_join_ip = _ip_hash THEN
      _flagged := true;
      PERFORM public.record_fraud_signal('same_ip_as_affiliate', _aff, _uid, _code, jsonb_build_object('ip_hash', _ip_hash));
    END IF;
    IF EXISTS (SELECT 1 FROM public.referral_attributions WHERE affiliate_user_id = _aff AND ip_hash = _ip_hash) THEN
      _flagged := true;
      PERFORM public.record_fraud_signal('repeated_ip_attribution', _aff, _uid, _code, jsonb_build_object('ip_hash', _ip_hash));
    END IF;
  END IF;
  INSERT INTO public.referral_attributions (referred_user_id, affiliate_user_id, code, ip_hash, email_hash, email_norm_hash, flagged)
  VALUES (_uid, _aff, _code, _ip_hash, encode(extensions.digest(lower(_email), 'sha256'), 'hex'), _norm, _flagged);
  RETURN jsonb_build_object('ok', true);
END $fn$;
REVOKE ALL ON FUNCTION public.attribute_referral(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.attribute_referral(text) TO authenticated, service_role;

-- Commission: a flagged attribution produces a held commission, never auto-eligible, and staff is notified.
CREATE OR REPLACE FUNCTION public.record_referral_commission(_user_id uuid, _session_id text, _amount_cents bigint, _currency text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _aff uuid; _flagged boolean;
BEGIN
  SELECT affiliate_user_id, flagged INTO _aff, _flagged FROM public.referral_attributions WHERE referred_user_id = _user_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', true, 'referred', false); END IF;
  INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, currency, status, eligible_at)
  VALUES (_aff, _user_id, _session_id, greatest(0, round(_amount_cents * 0.30)::int), lower(coalesce(_currency, 'usd')),
    CASE WHEN _flagged THEN 'held' ELSE 'pending' END, now() + interval '60 days')
  ON CONFLICT (stripe_session_id) DO NOTHING;
  IF _flagged THEN
    PERFORM public.notify_staff('referral_fraud', 'Referral commission held', 'A flagged referral produced a held commission. Review it in the fraud board.', NULL, '/admin/operations');
  END IF;
  RETURN jsonb_build_object('ok', true, 'referred', true, 'held', coalesce(_flagged, false));
END $fn$;
REVOKE ALL ON FUNCTION public.record_referral_commission(uuid, text, bigint, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_referral_commission(uuid, text, bigint, text) TO service_role;

-- Staff review: approve releases held commissions back to pending, reject cancels them; signals are resolved either way.
CREATE OR REPLACE FUNCTION public.review_referral_fraud(_affiliate_user_id uuid, _approve boolean, _note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _n int;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'staff only'; END IF;
  IF _approve THEN
    UPDATE public.referral_commissions SET status = 'pending' WHERE affiliate_user_id = _affiliate_user_id AND status = 'held';
  ELSE
    UPDATE public.referral_commissions SET status = 'cancelled' WHERE affiliate_user_id = _affiliate_user_id AND status = 'held';
  END IF;
  GET DIAGNOSTICS _n = ROW_COUNT;
  UPDATE public.referral_fraud_signals SET resolved_at = now(),
    detail = detail || jsonb_build_object('review_note', left(coalesce(_note, ''), 500), 'approved', _approve)
    WHERE affiliate_user_id = _affiliate_user_id AND resolved_at IS NULL;
  PERFORM public.notify_staff('referral_fraud_review', 'Referral fraud review',
    CASE WHEN _approve THEN 'Released ' ELSE 'Cancelled ' END || _n || ' held commission(s) for an affiliate.', NULL, '/admin/operations');
  RETURN jsonb_build_object('ok', true, 'commissions', _n, 'approved', _approve);
END $fn$;
REVOKE ALL ON FUNCTION public.review_referral_fraud(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_referral_fraud(uuid, boolean, text) TO authenticated, service_role;

-- Staff board: affiliates with open signals or held commissions, with amounts and reasons.
CREATE OR REPLACE FUNCTION public.referral_fraud_board()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'staff only'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
    'affiliate_user_id', s.affiliate_user_id,
    'open_signals', s.open_signals,
    'signal_types', s.signal_types,
    'held_cents', coalesce(c.held_cents, 0),
    'held_count', coalesce(c.held_count, 0),
    'last_signal_at', s.last_signal_at
  ) ORDER BY s.last_signal_at DESC) FROM (
    SELECT affiliate_user_id, count(*) AS open_signals, array_agg(DISTINCT signal_type) AS signal_types, max(created_at) AS last_signal_at
    FROM public.referral_fraud_signals WHERE resolved_at IS NULL GROUP BY affiliate_user_id
  ) s LEFT JOIN (
    SELECT affiliate_user_id, sum(amount_cents) AS held_cents, count(*) AS held_count
    FROM public.referral_commissions WHERE status = 'held' GROUP BY affiliate_user_id
  ) c ON c.affiliate_user_id = s.affiliate_user_id), '[]'::jsonb);
END $fn$;
REVOKE ALL ON FUNCTION public.referral_fraud_board() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.referral_fraud_board() TO authenticated, service_role;

-- Payout request: blocked while any commission is held for review.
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
  IF EXISTS (SELECT 1 FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'held') THEN
    RAISE EXCEPTION 'your account is under a routine review: payouts resume once it clears';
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

-- Dashboard: held commissions are excluded from earnings and shown separately.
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
    'clicks_daily', (SELECT coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'clicks', (SELECT count(*) FROM public.referral_clicks c WHERE c.code = _acc.code AND c.created_at >= d.day AND c.created_at < d.day + 1)) ORDER BY d.day), '[]'::jsonb) FROM generate_series((current_date - 29)::timestamptz, current_date::timestamptz, interval '1 day') AS d(day)),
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
END $fn$;
REVOKE ALL ON FUNCTION public.referral_dashboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.referral_dashboard() TO authenticated, service_role;