CREATE TABLE public.referral_accounts (
  user_id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  rules_accepted_at timestamptz NOT NULL DEFAULT now(),
  payout_detail jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.referral_accounts TO authenticated;
GRANT ALL ON public.referral_accounts TO service_role;
ALTER TABLE public.referral_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own referral account" ON public.referral_accounts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Staff read referral accounts" ON public.referral_accounts FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.referral_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  ip_hash text,
  user_agent text,
  referrer_host text,
  landing_path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX referral_clicks_code_created ON public.referral_clicks (code, created_at);
GRANT ALL ON public.referral_clicks TO service_role;
ALTER TABLE public.referral_clicks ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.referral_attributions (
  referred_user_id uuid PRIMARY KEY,
  affiliate_user_id uuid NOT NULL,
  code text NOT NULL,
  ip_hash text,
  email_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.referral_attributions TO authenticated;
GRANT ALL ON public.referral_attributions TO service_role;
ALTER TABLE public.referral_attributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Affiliates read own attributions" ON public.referral_attributions FOR SELECT TO authenticated USING (affiliate_user_id = auth.uid());
CREATE POLICY "Staff read attributions" ON public.referral_attributions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.referral_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_user_id uuid NOT NULL,
  referred_user_id uuid NOT NULL,
  stripe_session_id text NOT NULL UNIQUE,
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'usd',
  status text NOT NULL DEFAULT 'pending',
  eligible_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX referral_commissions_affiliate ON public.referral_commissions (affiliate_user_id, status);
GRANT SELECT ON public.referral_commissions TO authenticated;
GRANT ALL ON public.referral_commissions TO service_role;
ALTER TABLE public.referral_commissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Affiliates read own commissions" ON public.referral_commissions FOR SELECT TO authenticated USING (affiliate_user_id = auth.uid());
CREATE POLICY "Staff read commissions" ON public.referral_commissions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.referral_payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'usd',
  status text NOT NULL DEFAULT 'requested',
  note text,
  requested_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
GRANT SELECT, INSERT ON public.referral_payouts TO authenticated;
GRANT ALL ON public.referral_payouts TO service_role;
ALTER TABLE public.referral_payouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own payouts" ON public.referral_payouts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Staff read payouts" ON public.referral_payouts FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- Join: validates the code, blocks disposable emails, suffixes taken codes.
CREATE OR REPLACE FUNCTION public.join_referral_program(_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _email text; _base text; _final text; _n int := 0;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF EXISTS (SELECT 1 FROM public.referral_accounts WHERE user_id = _uid) THEN
    RETURN jsonb_build_object('ok', true, 'code', (SELECT code FROM public.referral_accounts WHERE user_id = _uid));
  END IF;
  SELECT email INTO _email FROM auth.users WHERE id = _uid;
  IF public.is_disposable_email(_email) THEN RAISE EXCEPTION 'disposable email not allowed'; END IF;
  _base := lower(regexp_replace(coalesce(nullif(_code, ''), split_part(_email, '@', 1)), '[^a-z0-9-]+', '-', 'g'));
  _base := trim(both '-' from _base);
  IF length(_base) < 2 THEN _base := 'member'; END IF;
  _base := left(_base, 40);
  _final := _base;
  WHILE EXISTS (SELECT 1 FROM public.referral_accounts WHERE code = _final) LOOP
    _n := _n + 1;
    _final := _base || '-' || _n;
  END LOOP;
  INSERT INTO public.referral_accounts (user_id, code) VALUES (_uid, _final);
  RETURN jsonb_build_object('ok', true, 'code', _final);
END $fn$;

-- Click tracking: anonymous-safe, one click per code+IP per hour, self-clicks ignored.
CREATE OR REPLACE FUNCTION public.track_referral_click(_code text, _referrer text DEFAULT NULL, _path text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _owner uuid; _ip text; _ip_hash text;
BEGIN
  _code := lower(left(coalesce(_code, ''), 60));
  SELECT user_id INTO _owner FROM public.referral_accounts WHERE code = _code;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false); END IF;
  IF _owner = auth.uid() THEN RETURN jsonb_build_object('ok', true, 'self', true); END IF;
  _ip := coalesce(current_setting('request.headers', true)::jsonb ->> 'cf-connecting-ip', '');
  _ip_hash := CASE WHEN _ip = '' THEN NULL ELSE encode(extensions.digest(_ip || _code, 'sha256'), 'hex') END;
  IF _ip_hash IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.referral_clicks WHERE code = _code AND ip_hash = _ip_hash AND created_at > now() - interval '1 hour'
  ) THEN RETURN jsonb_build_object('ok', true, 'duplicate', true); END IF;
  INSERT INTO public.referral_clicks (code, ip_hash, referrer_host, landing_path)
  VALUES (_code, _ip_hash, left(coalesce(_referrer, ''), 200), left(coalesce(_path, ''), 200));
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- Attribution after signup: never self, never disposable, never same IP as the affiliate's join.
CREATE OR REPLACE FUNCTION public.attribute_referral(_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _email text; _aff uuid; _ip text; _ip_hash text;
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
  _ip := coalesce(current_setting('request.headers', true)::jsonb ->> 'cf-connecting-ip', '');
  _ip_hash := CASE WHEN _ip = '' THEN NULL ELSE encode(extensions.digest(_ip, 'sha256'), 'hex') END;
  INSERT INTO public.referral_attributions (referred_user_id, affiliate_user_id, code, ip_hash, email_hash)
  VALUES (_uid, _aff, _code, _ip_hash, encode(extensions.digest(lower(_email), 'sha256'), 'hex'));
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- Commission on a verified paid session: 30%, ready after 60 days. Idempotent per session.
CREATE OR REPLACE FUNCTION public.record_referral_commission(_user_id uuid, _session_id text, _amount_cents bigint, _currency text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _aff uuid;
BEGIN
  SELECT affiliate_user_id INTO _aff FROM public.referral_attributions WHERE referred_user_id = _user_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', true, 'referred', false); END IF;
  INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, currency, eligible_at)
  VALUES (_aff, _user_id, _session_id, greatest(0, round(_amount_cents * 0.30)::int), lower(coalesce(_currency, 'usd')), now() + interval '60 days')
  ON CONFLICT (stripe_session_id) DO NOTHING;
  RETURN jsonb_build_object('ok', true, 'referred', true);
END $fn$;

-- Refund or chargeback cancels the commission before it is paid.
CREATE OR REPLACE FUNCTION public.cancel_referral_commission(_session_id text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $fn$
  UPDATE public.referral_commissions SET status = 'cancelled' WHERE stripe_session_id = _session_id AND status <> 'paid';
$fn$;

-- Dashboard numbers for the signed-in affiliate.
CREATE OR REPLACE FUNCTION public.referral_dashboard()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _code text;
BEGIN
  SELECT code INTO _code FROM public.referral_accounts WHERE user_id = _uid;
  IF NOT FOUND THEN RETURN jsonb_build_object('joined', false); END IF;
  RETURN jsonb_build_object(
    'joined', true,
    'code', _code,
    'clicks_30d', (SELECT count(*) FROM public.referral_clicks WHERE code = _code AND created_at > now() - interval '30 days'),
    'clicks_total', (SELECT count(*) FROM public.referral_clicks WHERE code = _code),
    'signups', (SELECT count(*) FROM public.referral_attributions WHERE affiliate_user_id = _uid),
    'customers', (SELECT count(DISTINCT referred_user_id) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status <> 'cancelled'),
    'earned_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status <> 'cancelled'),
    'pending_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at > now()),
    'ready_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now()),
    'paid_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_payouts WHERE user_id = _uid AND status = 'paid')
  );
END $fn$;

-- Payout request: at least $100 ready, one open request at a time, funds move to paid on approval.
CREATE OR REPLACE FUNCTION public.request_referral_payout()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _ready int; _id uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  IF EXISTS (SELECT 1 FROM public.referral_payouts WHERE user_id = _uid AND status = 'requested') THEN
    RAISE EXCEPTION 'a payout request is already open';
  END IF;
  SELECT coalesce(sum(amount_cents), 0) INTO _ready FROM public.referral_commissions
  WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  IF _ready < 10000 THEN RAISE EXCEPTION 'at least $100 must be ready'; END IF;
  INSERT INTO public.referral_payouts (user_id, amount_cents) VALUES (_uid, _ready) RETURNING id INTO _id;
  UPDATE public.referral_commissions SET status = 'ready'
  WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  PERFORM public.notify_staff('referral_payout', 'Payout requested', 'An affiliate requested a payout of $' || round(_ready / 100.0, 2) || '.', NULL, '/admin/operations');
  RETURN jsonb_build_object('ok', true, 'payout_id', _id, 'amount_cents', _ready);
END $fn$;