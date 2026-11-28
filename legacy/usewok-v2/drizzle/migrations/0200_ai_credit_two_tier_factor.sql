-- Platform factor: base under 0.15 credits is x 5/3 (two thirds added); 0.15 and above is x 4/3 (one third added).
CREATE OR REPLACE FUNCTION public.ai_credit_charge(_status text, _cost_usd numeric)
 RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $$
  SELECT CASE WHEN b <= 0 THEN 0 WHEN b < 0.15 THEN round(b * 5 / 3, 2) ELSE round(b * 4 / 3, 2) END
  FROM (SELECT public.ai_credit_base_charge(_status, _cost_usd) AS b) x;
$$;
REVOKE ALL ON FUNCTION public.ai_credit_charge(text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_charge(text, numeric) TO service_role;