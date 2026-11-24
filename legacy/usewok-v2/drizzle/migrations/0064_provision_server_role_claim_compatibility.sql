DO $migration$
DECLARE f record;
BEGIN
  FOR f IN SELECT pg_get_functiondef(oid) AS definition FROM pg_proc WHERE pronamespace='public'::regnamespace AND proname IN ('claim_client_provision','complete_client_provision') LOOP
    EXECUTE replace(f.definition, 'current_setting(''request.jwt.claim.role'',true)', 'auth.role()');
  END LOOP;
END $migration$;