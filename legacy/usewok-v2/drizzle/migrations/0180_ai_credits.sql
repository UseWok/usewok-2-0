-- AI credits: 1 credit = 0.01 USD of real Cheaper Inference billed cost. Server-only writes.
CREATE TABLE public.ai_credit_plans (
  price_id text PRIMARY KEY,
  monthly_credits numeric(14,4) NOT NULL,
  label text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_credit_plans TO authenticated;
GRANT ALL ON public.ai_credit_plans TO service_role;
ALTER TABLE public.ai_credit_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read credit plans" ON public.ai_credit_plans FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.ai_credit_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  period_key text NOT NULL,
  source text NOT NULL,
  granted numeric(14,4) NOT NULL,
  used numeric(14,4) NOT NULL DEFAULT 0,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, period_key)
);
GRANT SELECT ON public.ai_credit_wallets TO authenticated;
GRANT ALL ON public.ai_credit_wallets TO service_role;
ALTER TABLE public.ai_credit_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their credit wallets" ON public.ai_credit_wallets FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));

CREATE TABLE public.ai_credit_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  wallet_id uuid REFERENCES public.ai_credit_wallets(id) ON DELETE SET NULL,
  action text NOT NULL,
  mode text,
  effort text,
  model text,
  thread_id uuid,
  provider_request_id text UNIQUE,
  billing_status text NOT NULL,
  cost_usd numeric(14,6),
  credits numeric(14,4) NOT NULL DEFAULT 0,
  unlimited boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz
);
CREATE INDEX ai_credit_ledger_user_idx ON public.ai_credit_ledger (user_id, created_at DESC);
CREATE INDEX ai_credit_ledger_pending_idx ON public.ai_credit_ledger (user_id) WHERE billing_status = 'pending';
GRANT SELECT ON public.ai_credit_ledger TO authenticated;
GRANT ALL ON public.ai_credit_ledger TO service_role;
ALTER TABLE public.ai_credit_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their credit ledger" ON public.ai_credit_ledger FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));

-- Current monthly wallet. Staff: unlimited (still logged). Live subscription on a credit plan: plan allotment per billing period.
-- Paid pack without credit subscription: none (0). Free account: 20 credits per UTC calendar month.
CREATE OR REPLACE FUNCTION public.ai_credit_status(_uid uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s record; w public.ai_credit_wallets; k text; m_start timestamptz;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('unlimited',false,'balance',0,'granted',0,'source','none'); END IF;
  IF public.is_staff(_uid) THEN RETURN jsonb_build_object('unlimited',true,'balance',null,'granted',null,'source','staff'); END IF;
  SELECT sub.stripe_subscription_id, sub.current_period_start, sub.current_period_end, p.monthly_credits INTO s
    FROM public.subscriptions sub JOIN public.ai_credit_plans p ON p.price_id = sub.price_id
   WHERE sub.user_id = _uid AND sub.environment = 'live'
     AND ((sub.status IN ('active','trialing') AND (sub.current_period_end IS NULL OR sub.current_period_end > now()))
          OR (sub.status = 'canceled' AND sub.current_period_end > now()))
   ORDER BY sub.current_period_end DESC NULLS LAST LIMIT 1;
  IF FOUND AND s.current_period_start IS NOT NULL THEN
    k := 'sub:' || s.stripe_subscription_id || ':' || extract(epoch FROM s.current_period_start)::bigint;
    INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
      VALUES (_uid, k, 'subscription', s.monthly_credits, s.current_period_start, coalesce(s.current_period_end, s.current_period_start + interval '1 month'))
      ON CONFLICT (user_id, period_key) DO NOTHING;
  ELSIF EXISTS (SELECT 1 FROM public.orders WHERE customer_id = _uid AND status = 'paid' AND archived_at IS NULL) THEN
    RETURN jsonb_build_object('unlimited',false,'balance',0,'granted',0,'source','none');
  ELSE
    m_start := date_trunc('month', now() AT TIME ZONE 'utc') AT TIME ZONE 'utc';
    k := 'free:' || to_char(now() AT TIME ZONE 'utc', 'YYYY-MM');
    INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
      VALUES (_uid, k, 'free', 20, m_start, m_start + interval '1 month')
      ON CONFLICT (user_id, period_key) DO NOTHING;
  END IF;
  SELECT * INTO w FROM public.ai_credit_wallets WHERE user_id = _uid AND period_key = k;
  RETURN jsonb_build_object('unlimited',false,'wallet_id',w.id,'balance',greatest(w.granted - w.used,0),'granted',w.granted,'used',w.used,'period_end',w.period_end,'source',w.source);
END $$;

CREATE OR REPLACE FUNCTION public.my_ai_credits()
RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.ai_credit_status(auth.uid()) - 'wallet_id';
$$;

-- Apply one request's real billed cost to the wallet it was made against. Never charges more than the remaining balance.
CREATE OR REPLACE FUNCTION public.ai_credit_apply(_ledger_id uuid, _status text, _cost_usd numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE l public.ai_credit_ledger; w public.ai_credit_wallets; charge numeric := 0;
BEGIN
  SELECT * INTO l FROM public.ai_credit_ledger WHERE id = _ledger_id FOR UPDATE;
  IF NOT FOUND OR l.billing_status <> 'pending' THEN RETURN jsonb_build_object('applied',false); END IF;
  IF _status = 'pending' THEN RETURN jsonb_build_object('applied',false); END IF;
  IF NOT l.unlimited AND l.wallet_id IS NOT NULL AND _status IN ('settled','cached') AND coalesce(_cost_usd,0) > 0 THEN
    SELECT * INTO w FROM public.ai_credit_wallets WHERE id = l.wallet_id FOR UPDATE;
    charge := least(round(_cost_usd * 100, 4), greatest(w.granted - w.used, 0));
    UPDATE public.ai_credit_wallets SET used = used + charge WHERE id = w.id;
  END IF;
  UPDATE public.ai_credit_ledger SET billing_status = _status, cost_usd = _cost_usd, credits = charge, settled_at = now() WHERE id = l.id;
  RETURN jsonb_build_object('applied',true,'credits',charge);
END $$;

CREATE OR REPLACE FUNCTION public.ai_credit_record(_uid uuid, _action text, _mode text, _effort text, _model text, _thread uuid, _request_id text, _status text, _cost_usd numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE st jsonb := public.ai_credit_status(_uid); lid uuid;
BEGIN
  INSERT INTO public.ai_credit_ledger (user_id, wallet_id, action, mode, effort, model, thread_id, provider_request_id, billing_status, unlimited)
    VALUES (_uid, nullif(st->>'wallet_id','')::uuid, _action, _mode, _effort, _model, _thread, _request_id, 'pending', coalesce((st->>'unlimited')::boolean,false))
    ON CONFLICT (provider_request_id) DO NOTHING RETURNING id INTO lid;
  IF lid IS NULL THEN RETURN jsonb_build_object('duplicate',true); END IF;
  RETURN public.ai_credit_apply(lid, coalesce(_status,'pending'), _cost_usd) || jsonb_build_object('ledger_id', lid);
END $$;

REVOKE ALL ON FUNCTION public.ai_credit_status(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ai_credit_apply(uuid, text, numeric) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.ai_credit_record(uuid, text, text, text, text, uuid, text, text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_status(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.ai_credit_apply(uuid, text, numeric) TO service_role;
GRANT EXECUTE ON FUNCTION public.ai_credit_record(uuid, text, text, text, text, uuid, text, text, numeric) TO service_role;
REVOKE ALL ON FUNCTION public.my_ai_credits() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_ai_credits() TO authenticated;