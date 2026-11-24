CREATE OR REPLACE FUNCTION public.promote_ready_items_v() RETURNS void LANGUAGE sql AS $$ SELECT $$;
DROP FUNCTION public.promote_ready_items_v();
DO $$ DECLARE src text; BEGIN
  SELECT pg_get_functiondef('public.promote_ready_items()'::regprocedure) INTO src;
  EXECUTE replace(src, 'set_config(''app.actor_type'', ''scheduled_job'', true)', 'set_config(''app.actor_type'', ''system'', true)');
END $$;