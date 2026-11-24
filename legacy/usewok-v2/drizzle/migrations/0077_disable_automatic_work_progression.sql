CREATE OR REPLACE FUNCTION public.start_due_work(_order_id uuid) RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT 0 $$;
COMMENT ON FUNCTION public.start_due_work(uuid) IS 'DISABLED: automatic stage progression removed; only staff/agents change work status.';
CREATE OR REPLACE FUNCTION public.promote_ready_items() RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT 0 $$;
COMMENT ON FUNCTION public.promote_ready_items() IS 'DISABLED: no automatic stage display; status changes only through real staff/agent updates.';