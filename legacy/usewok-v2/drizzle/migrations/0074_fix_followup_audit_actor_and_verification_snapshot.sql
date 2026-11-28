DO $migration$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.admin_client_followup(uuid,text,integer,boolean)'::regprocedure) INTO definition;
 definition:=replace(definition,'VALUES(auth.uid(),''admin'',''client_followup_','VALUES(auth.uid(),''user'',''client_followup_');
 EXECUTE definition;
 SELECT pg_get_functiondef('public.client_followup_evidence(uuid)'::regprocedure) INTO definition;
 definition:=replace(definition,'jsonb_build_array(id,status,public_url,type)','jsonb_build_array(id,status,public_url,type,title,updated_at)');
 definition:=replace(definition,'jsonb_build_array(id,status,proof_url,verified_at)','jsonb_build_array(id,status,proof_url,verified_at,title,updated_at)');
 EXECUTE definition;
END $migration$;