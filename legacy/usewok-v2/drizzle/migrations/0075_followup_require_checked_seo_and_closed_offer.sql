DO $migration$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef('public.admin_client_followup(uuid,text,integer,boolean)'::regprocedure) INTO definition;
 definition:=replace(definition,'IF _action=''email_sent'' THEN','IF _action=''work_done'' AND _day=21 AND NOT EXISTS(SELECT 1 FROM public.client_followup_steps WHERE order_id=o.id AND day=17 AND email_sent_at IS NOT NULL) THEN RAISE EXCEPTION ''Closure email must be sent before offering a subscription''; END IF; IF _action=''email_sent'' THEN');
 definition:=replace(definition,'(_day=5 AND evidence->>''seo_url'' IS NOT NULL)','(_day=5 AND evidence->>''seo_url'' IS NOT NULL AND EXISTS(SELECT 1 FROM public.client_followup_steps WHERE order_id=o.id AND day=5 AND work_done_at IS NOT NULL))');
 EXECUTE definition;
END $migration$;