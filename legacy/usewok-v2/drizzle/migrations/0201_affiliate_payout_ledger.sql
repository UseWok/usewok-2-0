-- Affiliate money ledger: refunds, disputes, clawbacks, monthly payout batch and admin payment.
ALTER TABLE public.referral_commissions
  ADD COLUMN IF NOT EXISTS stripe_payment_intent text,
  ADD COLUMN IF NOT EXISTS original_amount_cents integer,
  ADD COLUMN IF NOT EXISTS payout_id uuid,
  ADD COLUMN IF NOT EXISTS parent_id uuid,
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'commission',
  ADD COLUMN IF NOT EXISTS reason text,
  ADD COLUMN IF NOT EXISTS status_before_dispute text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
UPDATE public.referral_commissions SET original_amount_cents = amount_cents WHERE original_amount_cents IS NULL;
CREATE INDEX IF NOT EXISTS referral_commissions_pi ON public.referral_commissions (stripe_payment_intent) WHERE stripe_payment_intent IS NOT NULL;
CREATE INDEX IF NOT EXISTS referral_commissions_payout ON public.referral_commissions (payout_id) WHERE payout_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS referral_commissions_parent ON public.referral_commissions (parent_id) WHERE parent_id IS NOT NULL;

ALTER TABLE public.referral_payouts
  ADD COLUMN IF NOT EXISTS method text,
  ADD COLUMN IF NOT EXISTS detail_snapshot jsonb,
  ADD COLUMN IF NOT EXISTS reference text,
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'request',
  ADD COLUMN IF NOT EXISTS resolved_by uuid;

-- New commissions remember their original amount (refunds are computed from it).
CREATE OR REPLACE FUNCTION public.record_referral_commission(_user_id uuid, _session_id text, _amount_cents bigint, _currency text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _aff uuid; _flagged boolean; _amt int;
BEGIN
  SELECT affiliate_user_id, flagged INTO _aff, _flagged FROM public.referral_attributions WHERE referred_user_id = _user_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', true, 'referred', false); END IF;
  IF coalesce(_amount_cents, 0) <= 0 THEN RETURN jsonb_build_object('ok', true, 'referred', true, 'commission', 0); END IF;
  _amt := least(2000, _amount_cents)::int;
  INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, original_amount_cents, currency, status, eligible_at)
  VALUES (_aff, _user_id, _session_id, _amt, _amt, lower(coalesce(_currency, 'usd')),
    CASE WHEN _flagged THEN 'held' ELSE 'pending' END, now() + interval '60 days')
  ON CONFLICT (stripe_session_id) DO NOTHING;
  IF _flagged THEN
    PERFORM public.notify_staff('referral_fraud', 'Referral commission held', 'A flagged referral produced a held commission. Review it in Affiliates.', NULL, '/admin/affiliates');
  END IF;
  RETURN jsonb_build_object('ok', true, 'referred', true, 'held', coalesce(_flagged, false));
END $function$;

-- Re-totals an open payout after one of its lines changed; below $50 it is withdrawn and everything carries over.
CREATE OR REPLACE FUNCTION public.referral_payout_recount(_payout_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _sum int;
BEGIN
  IF _payout_id IS NULL THEN RETURN; END IF;
  PERFORM 1 FROM public.referral_payouts WHERE id = _payout_id AND status = 'requested' FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  SELECT coalesce(sum(amount_cents), 0) INTO _sum FROM public.referral_commissions WHERE payout_id = _payout_id AND status = 'ready';
  IF _sum < 5000 THEN
    UPDATE public.referral_commissions SET status = 'pending', payout_id = NULL, updated_at = now() WHERE payout_id = _payout_id AND status = 'ready';
    UPDATE public.referral_payouts SET status = 'cancelled', amount_cents = _sum, resolved_at = now(),
      note = 'Withdrawn automatically: a refund or dispute took it under $50. The balance carries over.' WHERE id = _payout_id;
  ELSE
    UPDATE public.referral_payouts SET amount_cents = _sum WHERE id = _payout_id;
  END IF;
END $fn$;
REVOKE ALL ON FUNCTION public.referral_payout_recount(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.referral_payout_recount(uuid) TO service_role;

-- Refunds and disputes. Unpaid commissions are reduced, frozen or cancelled in place;
-- already-paid ones get a negative line that comes off the next payout (restored if the dispute is won).
CREATE OR REPLACE FUNCTION public.reverse_referral_commission(_session_id text, _payment_intent text, _kind text, _paid_cents bigint, _reversed_cents bigint, _ref text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.referral_commissions; _base int; _target int; _effective int; _delta int; _pid uuid;
BEGIN
  IF _kind NOT IN ('refund', 'dispute_open', 'dispute_won', 'dispute_lost') THEN RAISE EXCEPTION 'unknown reversal kind'; END IF;
  SELECT * INTO c FROM public.referral_commissions
   WHERE kind = 'commission'
     AND ((_session_id IS NOT NULL AND stripe_session_id = _session_id)
       OR (_payment_intent IS NOT NULL AND stripe_payment_intent = _payment_intent))
   ORDER BY created_at LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', true, 'commission', false); END IF;
  _base := coalesce(c.original_amount_cents, c.amount_cents);
  _pid := c.payout_id;
  SELECT c.amount_cents + coalesce(sum(amount_cents), 0) INTO _effective FROM public.referral_commissions WHERE parent_id = c.id AND status <> 'cancelled';

  IF _kind = 'refund' THEN
    _target := CASE WHEN coalesce(_paid_cents, 0) <= 0 OR coalesce(_reversed_cents, 0) >= _paid_cents THEN 0
      ELSE floor(_base::numeric * (_paid_cents - coalesce(_reversed_cents, 0)) / _paid_cents)::int END;
    IF c.status = 'paid' THEN
      _delta := least(_target, c.amount_cents) - _effective;
      IF c.reason = 'dispute_open' THEN _delta := 0; END IF; -- already frozen to zero by the dispute
      IF _delta < 0 THEN
        INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, original_amount_cents, currency, status, eligible_at, kind, parent_id, reason)
        VALUES (c.affiliate_user_id, c.referred_user_id, c.stripe_session_id || ':' || _ref, _delta, _delta, c.currency, 'pending', now(), 'clawback', c.id, 'refund')
        ON CONFLICT (stripe_session_id) DO NOTHING;
      END IF;
    ELSIF c.status <> 'cancelled' THEN
      UPDATE public.referral_commissions SET amount_cents = _target,
        status = CASE WHEN _target = 0 THEN 'cancelled' ELSE status END,
        payout_id = CASE WHEN _target = 0 THEN NULL ELSE payout_id END,
        reason = CASE WHEN _target = 0 THEN 'refunded' ELSE 'partially_refunded' END, updated_at = now()
      WHERE id = c.id;
      PERFORM public.referral_payout_recount(_pid);
    END IF;

  ELSIF _kind = 'dispute_open' THEN
    IF c.status = 'paid' THEN
      IF _effective > 0 THEN
        INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, original_amount_cents, currency, status, eligible_at, kind, parent_id, reason)
        VALUES (c.affiliate_user_id, c.referred_user_id, c.stripe_session_id || ':' || _ref, -_effective, -_effective, c.currency, 'pending', now(), 'clawback', c.id, 'dispute')
        ON CONFLICT (stripe_session_id) DO NOTHING;
      END IF;
      UPDATE public.referral_commissions SET reason = 'dispute_open', updated_at = now() WHERE id = c.id;
    ELSIF c.status IN ('pending', 'held', 'ready') THEN
      UPDATE public.referral_commissions SET status_before_dispute = CASE WHEN c.status = 'ready' THEN 'pending' ELSE c.status END,
        status = 'disputed', payout_id = NULL, reason = 'dispute_open', updated_at = now() WHERE id = c.id;
      PERFORM public.referral_payout_recount(_pid);
    END IF;

  ELSIF _kind = 'dispute_won' THEN
    IF c.status = 'disputed' THEN
      UPDATE public.referral_commissions SET status = coalesce(status_before_dispute, 'pending'), status_before_dispute = NULL, reason = 'dispute_won', updated_at = now() WHERE id = c.id;
    ELSIF c.status = 'paid' AND c.reason = 'dispute_open' THEN
      _delta := c.amount_cents - _effective;
      IF _delta > 0 THEN
        INSERT INTO public.referral_commissions (affiliate_user_id, referred_user_id, stripe_session_id, amount_cents, original_amount_cents, currency, status, eligible_at, kind, parent_id, reason)
        VALUES (c.affiliate_user_id, c.referred_user_id, c.stripe_session_id || ':' || _ref, _delta, _delta, c.currency, 'pending', now(), 'restore', c.id, 'dispute_won')
        ON CONFLICT (stripe_session_id) DO NOTHING;
      END IF;
      UPDATE public.referral_commissions SET reason = 'dispute_won', updated_at = now() WHERE id = c.id;
    END IF;

  ELSE -- dispute_lost
    IF c.status = 'disputed' THEN
      UPDATE public.referral_commissions SET status = 'cancelled', status_before_dispute = NULL, reason = 'dispute_lost', updated_at = now() WHERE id = c.id;
    ELSIF c.status = 'paid' THEN
      UPDATE public.referral_commissions SET reason = 'dispute_lost', updated_at = now() WHERE id = c.id;
    END IF;
  END IF;

  INSERT INTO public.audit_logs (actor_type, action, entity_type, entity_id, after_data)
  VALUES ('stripe_webhook', 'referral_' || _kind, 'referral_commissions', c.id::text,
    jsonb_build_object('ref', _ref, 'paid_cents', _paid_cents, 'reversed_cents', _reversed_cents, 'status_before', c.status));
  RETURN jsonb_build_object('ok', true, 'commission', true, 'kind', _kind);
END $fn$;
REVOKE ALL ON FUNCTION public.reverse_referral_commission(text, text, text, bigint, bigint, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reverse_referral_commission(text, text, text, bigint, bigint, text) TO service_role;

-- Legacy entry point kept working: a full refund.
CREATE OR REPLACE FUNCTION public.cancel_referral_commission(_session_id text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $fn$
  SELECT public.reverse_referral_commission(_session_id, NULL, 'refund', 1, 1, 'legacy-cancel');
$fn$;

-- Opens one payout for an affiliate from everything unlocked (net of deductions). Returns NULL when not eligible.
CREATE OR REPLACE FUNCTION public.open_referral_payout(_uid uuid, _source text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _acc public.referral_accounts; _ready int; _id uuid;
BEGIN
  SELECT * INTO _acc FROM public.referral_accounts WHERE user_id = _uid FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'reason', 'join the program first'); END IF;
  IF _acc.payout_method IS NULL THEN RETURN jsonb_build_object('ok', false, 'reason', 'add your payout details first'); END IF;
  IF _acc.payout_hold_until IS NOT NULL AND _acc.payout_hold_until > now() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'payout details changed recently: the next payout can go out from ' || to_char(_acc.payout_hold_until, 'Mon DD, YYYY'));
  END IF;
  IF EXISTS (SELECT 1 FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'held') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'your account is under a routine review: payouts resume once it clears');
  END IF;
  IF EXISTS (SELECT 1 FROM public.referral_payouts WHERE user_id = _uid AND status = 'requested') THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'a payout request is already open');
  END IF;
  PERFORM 1 FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now() FOR UPDATE;
  SELECT coalesce(sum(amount_cents), 0) INTO _ready FROM public.referral_commissions
    WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  IF _ready < 5000 THEN RETURN jsonb_build_object('ok', false, 'reason', 'at least $50 must be ready'); END IF;
  INSERT INTO public.referral_payouts (user_id, amount_cents, method, detail_snapshot, source)
  VALUES (_uid, _ready, _acc.payout_method, _acc.payout_detail, _source) RETURNING id INTO _id;
  UPDATE public.referral_commissions SET status = 'ready', payout_id = _id, updated_at = now()
    WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now();
  RETURN jsonb_build_object('ok', true, 'payout_id', _id, 'amount_cents', _ready);
END $fn$;
REVOKE ALL ON FUNCTION public.open_referral_payout(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.open_referral_payout(uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.request_referral_payout()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _uid uuid := auth.uid(); _r jsonb;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
  _r := public.open_referral_payout(_uid, 'request');
  IF NOT (_r->>'ok')::boolean THEN RAISE EXCEPTION '%', _r->>'reason'; END IF;
  PERFORM public.notify_staff('referral_payout', 'Payout requested', 'An affiliate requested a payout of $' || round((_r->>'amount_cents')::numeric / 100, 2) || '.', NULL, '/admin/affiliates');
  RETURN _r;
END $function$;

-- 1st of each month: every affiliate with $50+ unlocked gets a payout queued automatically.
CREATE OR REPLACE FUNCTION public.create_monthly_referral_payouts()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _a record; _r jsonb; _n int := 0; _total bigint := 0;
BEGIN
  FOR _a IN SELECT affiliate_user_id FROM public.referral_commissions
    WHERE status = 'pending' AND eligible_at <= now() GROUP BY affiliate_user_id HAVING sum(amount_cents) >= 5000
  LOOP
    _r := public.open_referral_payout(_a.affiliate_user_id, 'monthly');
    IF (_r->>'ok')::boolean THEN _n := _n + 1; _total := _total + (_r->>'amount_cents')::bigint; END IF;
  END LOOP;
  IF _n > 0 THEN
    PERFORM public.notify_staff('referral_payout', 'Monthly affiliate payouts ready', _n || ' payout(s) to send, $' || round(_total / 100.0, 2) || ' in total.', NULL, '/admin/affiliates');
  END IF;
  RETURN jsonb_build_object('ok', true, 'payouts', _n, 'total_cents', _total);
END $fn$;
REVOKE ALL ON FUNCTION public.create_monthly_referral_payouts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_monthly_referral_payouts() TO service_role;

-- Staff board: what to keep in Stripe, what to send now, history.
CREATE OR REPLACE FUNCTION public.admin_referral_payout_board()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _hold bigint; _ready bigint; _open bigint; _paid bigint; _disputed bigint; _review bigint;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'staff only'; END IF;
  SELECT coalesce(sum(amount_cents), 0) INTO _hold FROM public.referral_commissions WHERE status = 'pending' AND eligible_at > now();
  SELECT coalesce(sum(greatest(0, s)), 0) INTO _ready FROM (SELECT sum(amount_cents) s FROM public.referral_commissions WHERE status = 'pending' AND eligible_at <= now() GROUP BY affiliate_user_id) x;
  SELECT coalesce(sum(amount_cents), 0) INTO _open FROM public.referral_payouts WHERE status = 'requested';
  SELECT coalesce(sum(amount_cents), 0) INTO _paid FROM public.referral_payouts WHERE status = 'paid';
  SELECT coalesce(sum(amount_cents), 0) INTO _disputed FROM public.referral_commissions WHERE status = 'disputed';
  SELECT coalesce(sum(amount_cents), 0) INTO _review FROM public.referral_commissions WHERE status = 'held';
  RETURN jsonb_build_object(
    'hold_cents', _hold, 'ready_cents', _ready, 'open_cents', _open, 'paid_cents', _paid,
    'disputed_cents', _disputed, 'review_cents', _review,
    'reserve_cents', _hold + _ready + _open + _disputed + _review,
    'open', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'amount_cents', p.amount_cents, 'currency', p.currency, 'requested_at', p.requested_at,
        'source', p.source, 'method', coalesce(p.method, a.payout_method), 'detail', coalesce(p.detail_snapshot, a.payout_detail),
        'code', a.code, 'email', u.email, 'lines', (SELECT count(*) FROM public.referral_commissions c WHERE c.payout_id = p.id)) ORDER BY p.requested_at), '[]'::jsonb)
      FROM public.referral_payouts p LEFT JOIN public.referral_accounts a ON a.user_id = p.user_id LEFT JOIN auth.users u ON u.id = p.user_id
      WHERE p.status = 'requested'),
    'history', (SELECT coalesce(jsonb_agg(h ORDER BY h->>'resolved_at' DESC), '[]'::jsonb) FROM (
      SELECT jsonb_build_object('id', p.id, 'amount_cents', p.amount_cents, 'status', p.status, 'reference', p.reference, 'note', p.note,
        'resolved_at', p.resolved_at, 'code', a.code, 'method', p.method) h
      FROM public.referral_payouts p LEFT JOIN public.referral_accounts a ON a.user_id = p.user_id
      WHERE p.status <> 'requested' ORDER BY p.resolved_at DESC NULLS LAST LIMIT 30) t),
    'review', public.referral_fraud_board()
  );
END $fn$;
REVOKE ALL ON FUNCTION public.admin_referral_payout_board() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_referral_payout_board() TO authenticated, service_role;

-- Staff marks a payout as sent (with the bank/Wise reference) or sends it back to the balance.
CREATE OR REPLACE FUNCTION public.admin_resolve_referral_payout(_payout_id uuid, _paid boolean, _reference text, _note text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE _uid uuid := auth.uid(); _p public.referral_payouts; _ref text := nullif(left(trim(coalesce(_reference, '')), 120), '');
BEGIN
  IF NOT public.is_staff(_uid) THEN RAISE EXCEPTION 'staff only'; END IF;
  SELECT * INTO _p FROM public.referral_payouts WHERE id = _payout_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'payout not found'; END IF;
  IF _p.status <> 'requested' THEN RAISE EXCEPTION 'this payout was already handled'; END IF;
  IF _paid THEN
    IF _ref IS NULL THEN RAISE EXCEPTION 'add the transfer reference'; END IF;
    UPDATE public.referral_payouts SET status = 'paid', reference = _ref, note = nullif(left(trim(coalesce(_note, '')), 500), ''), resolved_at = now(), resolved_by = _uid WHERE id = _p.id;
    UPDATE public.referral_commissions SET status = 'paid', updated_at = now() WHERE payout_id = _p.id AND status = 'ready';
    INSERT INTO public.notifications (user_id, type, title, body, target_url)
    VALUES (_p.user_id, 'referral_payout_paid', 'Affiliate payout sent', '$' || round(_p.amount_cents / 100.0, 2) || ' is on its way to your account.', '/app/referral');
  ELSE
    UPDATE public.referral_commissions SET status = 'pending', payout_id = NULL, updated_at = now() WHERE payout_id = _p.id AND status = 'ready';
    UPDATE public.referral_payouts SET status = 'cancelled', note = nullif(left(trim(coalesce(_note, '')), 500), ''), resolved_at = now(), resolved_by = _uid WHERE id = _p.id;
  END IF;
  INSERT INTO public.audit_logs (actor_id, actor_type, action, entity_type, entity_id, after_data)
  VALUES (_uid, 'staff', CASE WHEN _paid THEN 'referral_payout_paid' ELSE 'referral_payout_cancelled' END, 'referral_payouts', _p.id::text,
    jsonb_build_object('amount_cents', _p.amount_cents, 'reference', _ref, 'note', _note));
  RETURN jsonb_build_object('ok', true);
END $fn$;
REVOKE ALL ON FUNCTION public.admin_resolve_referral_payout(uuid, boolean, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_resolve_referral_payout(uuid, boolean, text, text) TO authenticated, service_role;

-- Affiliate dashboard: same as before, plus disputes and deduction lines.
CREATE OR REPLACE FUNCTION public.referral_dashboard()
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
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
    'customers', (SELECT count(DISTINCT referred_user_id) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND kind = 'commission' AND status NOT IN ('cancelled', 'held')),
    'earned_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status NOT IN ('cancelled', 'held', 'disputed')),
    'held_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'held'),
    'disputed_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'disputed'),
    'pending_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at > now()),
    'ready_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_commissions WHERE affiliate_user_id = _uid AND status = 'pending' AND eligible_at <= now()),
    'paid_cents', (SELECT coalesce(sum(amount_cents), 0) FROM public.referral_payouts WHERE user_id = _uid AND status = 'paid'),
    'commissions', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'amount_cents', c.amount_cents, 'status', c.status, 'kind', c.kind, 'reason', c.reason, 'created_at', c.created_at, 'eligible_at', c.eligible_at) ORDER BY c.created_at DESC), '[]'::jsonb) FROM (SELECT * FROM public.referral_commissions WHERE affiliate_user_id = _uid ORDER BY created_at DESC LIMIT 50) c),
    'payout_method', _acc.payout_method,
    'payout_summary', _summary,
    'payout_hold_until', _acc.payout_hold_until,
    'payout_detail', CASE WHEN _acc.payout_method IS NULL THEN NULL ELSE _acc.payout_detail END,
    'payouts', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'amount_cents', p.amount_cents, 'status', p.status, 'requested_at', p.requested_at, 'resolved_at', p.resolved_at) ORDER BY p.requested_at DESC), '[]'::jsonb) FROM public.referral_payouts p WHERE p.user_id = _uid)
  );
END $function$;