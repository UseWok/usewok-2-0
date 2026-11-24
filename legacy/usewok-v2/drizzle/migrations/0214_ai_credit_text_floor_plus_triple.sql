CREATE OR REPLACE FUNCTION public.ai_credit_charge(_status text, _cost_usd numeric, _action text)
 RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $$
  SELECT CASE WHEN b <= 0 THEN 0
              WHEN _action = 'image' THEN round(b * 1.2, 2)
              ELSE round(0.15 + 3 * round(greatest(coalesce(_cost_usd, 0), 0) / 0.01, 2), 2) END
  FROM (SELECT public.ai_credit_base_charge(_status, _cost_usd) AS b) x;
$$;
REVOKE ALL ON FUNCTION public.ai_credit_charge(text, numeric, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_charge(text, numeric, text) TO service_role;