ALTER TABLE public.ai_credit_ledger ADD COLUMN IF NOT EXISTS base_credits numeric;
COMMENT ON COLUMN public.ai_credit_ledger.base_credits IS 'Charge before the platform factor (internal only); credits holds the debited amount.';

CREATE OR REPLACE FUNCTION public.ai_credit_base_charge(_status text, _cost_usd numeric)
 RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $$
  SELECT CASE WHEN _status IN ('settled','cached') THEN greatest(0.05, round(coalesce(_cost_usd,0) / 0.01, 2)) ELSE 0 END;
$$;

CREATE OR REPLACE FUNCTION public.ai_credit_charge(_status text, _cost_usd numeric)
 RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $$
  SELECT round(public.ai_credit_base_charge(_status, _cost_usd) * 4 / 3, 2);
$$;

CREATE OR REPLACE FUNCTION public.ai_credit_apply(_ledger_id uuid, _status text, _cost_usd numeric)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE l public.ai_credit_ledger; w public.ai_credit_wallets; base numeric; due numeric; charge numeric := 0;
BEGIN
  SELECT * INTO l FROM public.ai_credit_ledger WHERE id = _ledger_id FOR UPDATE;
  IF NOT FOUND OR l.billing_status <> 'pending' THEN RETURN jsonb_build_object('applied',false); END IF;
  IF _status = 'pending' THEN RETURN jsonb_build_object('applied',false); END IF;
  base := public.ai_credit_base_charge(_status, _cost_usd);
  due := public.ai_credit_charge(_status, _cost_usd);
  IF NOT l.unlimited AND l.wallet_id IS NOT NULL AND due > 0 THEN
    SELECT * INTO w FROM public.ai_credit_wallets WHERE id = l.wallet_id FOR UPDATE;
    charge := least(due, greatest(w.granted - w.used, 0));
    UPDATE public.ai_credit_wallets SET used = used + charge WHERE id = w.id;
  END IF;
  UPDATE public.ai_credit_ledger SET billing_status = _status, cost_usd = _cost_usd, base_credits = base, credits = charge, settled_at = now() WHERE id = l.id;
  RETURN jsonb_build_object('applied',true,'credits',charge,'charge',due);
END $function$;

REVOKE ALL ON FUNCTION public.ai_credit_base_charge(text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_base_charge(text, numeric) TO service_role;