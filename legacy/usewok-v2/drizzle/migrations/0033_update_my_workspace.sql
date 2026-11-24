CREATE OR REPLACE FUNCTION public.update_my_workspace(_name text, _market text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _market IS NOT NULL AND _market NOT IN ('United States','Europe','United Kingdom','Worldwide') THEN RAISE EXCEPTION 'Invalid market'; END IF;
  UPDATE public.organizations SET name = coalesce(nullif(left(trim(_name),120),''), name), target_market = coalesce(_market, target_market)
  WHERE customer_owner_id = auth.uid();
END $$;
REVOKE EXECUTE ON FUNCTION public.update_my_workspace(text, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.update_my_workspace(text, text) TO authenticated;