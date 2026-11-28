CREATE OR REPLACE FUNCTION public.request_account_deletion()
 RETURNS timestamp with time zone LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE t timestamptz := now() + interval '30 days';
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  UPDATE public.profiles SET deletion_scheduled_for = t WHERE id = auth.uid();
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id) VALUES (auth.uid(), 'customer', 'account_deletion_requested', 'profile', auth.uid()::text);
  RETURN t;
END $function$;

CREATE OR REPLACE FUNCTION public.get_workspace_video()
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE WHEN auth.uid() IS NULL THEN NULL ELSE
    (SELECT value FROM public.admin_settings WHERE key = 'workspace_video' AND coalesce(value->>'url','') <> '') END
$$;
REVOKE ALL ON FUNCTION public.get_workspace_video() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_workspace_video() TO authenticated;