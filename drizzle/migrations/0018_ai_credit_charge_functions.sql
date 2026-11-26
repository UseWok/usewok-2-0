CREATE OR REPLACE FUNCTION public.ai_credit_balance(_workspace uuid, _allowance numeric)
RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT GREATEST(0, COALESCE(_allowance, 0) - COALESCE(SUM(credits), 0))
  FROM public.ai_credit_ledger
  WHERE workspace_id = _workspace AND created_at >= date_trunc('month', now())
$$;

CREATE OR REPLACE FUNCTION public.charge_ai_credits(
  _workspace uuid, _user uuid, _request text, _kind text, _model text,
  _prompt_tokens integer, _completion_tokens integer,
  _cost_usd numeric, _credits numeric, _allowance numeric)
RETURNS TABLE(debited numeric, available numeric)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE used numeric; avail numeric;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(_workspace::text, 0));
  INSERT INTO public.ai_credit_ledger
    (workspace_id, user_id, request_id, kind, model, prompt_tokens, completion_tokens, cost_usd, credits)
  VALUES (_workspace, _user, _request, _kind, _model, _prompt_tokens, _completion_tokens, _cost_usd, _credits)
  ON CONFLICT (request_id) DO NOTHING;
  SELECT COALESCE(SUM(credits), 0) INTO used FROM public.ai_credit_ledger
    WHERE workspace_id = _workspace AND created_at >= date_trunc('month', now());
  avail := GREATEST(0, COALESCE(_allowance, 0) - used);
  RETURN QUERY SELECT _credits, avail;
END $$;

REVOKE ALL ON FUNCTION public.ai_credit_balance(uuid, numeric) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.charge_ai_credits(uuid, uuid, text, text, text, integer, integer, numeric, numeric, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_balance(uuid, numeric) TO service_role;
GRANT EXECUTE ON FUNCTION public.charge_ai_credits(uuid, uuid, text, text, text, integer, integer, numeric, numeric, numeric) TO service_role;