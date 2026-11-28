-- Charge rule (owner, Nov 8 2026): raw = billed_cost_usd / 0.01; charge = max(0.05, round(raw, 2)) per successful call.
-- Failed/unbilled calls charge 0. Never more than the remaining balance (no negative balance, no overage).
CREATE OR REPLACE FUNCTION public.ai_credit_charge(_status text, _cost_usd numeric)
RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN _status IN ('settled','cached') THEN greatest(0.05, round(coalesce(_cost_usd,0) / 0.01, 2)) ELSE 0 END;
$$;

CREATE OR REPLACE FUNCTION public.ai_credit_apply(_ledger_id uuid, _status text, _cost_usd numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE l public.ai_credit_ledger; w public.ai_credit_wallets; due numeric; charge numeric := 0;
BEGIN
  SELECT * INTO l FROM public.ai_credit_ledger WHERE id = _ledger_id FOR UPDATE;
  IF NOT FOUND OR l.billing_status <> 'pending' THEN RETURN jsonb_build_object('applied',false); END IF;
  IF _status = 'pending' THEN RETURN jsonb_build_object('applied',false); END IF;
  due := public.ai_credit_charge(_status, _cost_usd);
  IF NOT l.unlimited AND l.wallet_id IS NOT NULL AND due > 0 THEN
    SELECT * INTO w FROM public.ai_credit_wallets WHERE id = l.wallet_id FOR UPDATE;
    charge := least(due, greatest(w.granted - w.used, 0));
    UPDATE public.ai_credit_wallets SET used = used + charge WHERE id = w.id;
  END IF;
  UPDATE public.ai_credit_ledger SET billing_status = _status, cost_usd = _cost_usd, credits = charge, settled_at = now() WHERE id = l.id;
  RETURN jsonb_build_object('applied',true,'credits',charge,'charge',due);
END $$;

REVOKE ALL ON FUNCTION public.ai_credit_charge(text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_charge(text, numeric) TO service_role;
REVOKE ALL ON FUNCTION public.ai_credit_apply(uuid, text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_apply(uuid, text, numeric) TO service_role;