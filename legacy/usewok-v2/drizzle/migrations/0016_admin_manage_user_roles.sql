CREATE OR REPLACE FUNCTION public.admin_set_user_role(_target_user_id uuid, _new_role public.app_role)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE old_role text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator access required';
  END IF;
  IF _target_user_id IS NULL OR _new_role NOT IN ('user'::public.app_role, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only user and admin roles can be assigned';
  END IF;
  IF _target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot change your own role';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext(_target_user_id::text));
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _target_user_id AND role IN ('owner', 'operator')) THEN
    RAISE EXCEPTION 'Protected account roles cannot be changed here';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _target_user_id) THEN
    RAISE EXCEPTION 'Account not found';
  END IF;
  SELECT role::text INTO old_role FROM public.user_roles
    WHERE user_id = _target_user_id AND role IN ('admin', 'user')
    ORDER BY CASE role WHEN 'admin' THEN 0 ELSE 1 END LIMIT 1;
  IF old_role = _new_role::text AND
    (SELECT count(*) FROM public.user_roles WHERE user_id = _target_user_id AND role IN ('admin', 'user')) = 1 THEN
    RETURN old_role;
  END IF;
  DELETE FROM public.user_roles WHERE user_id = _target_user_id AND role IN ('admin', 'user');
  INSERT INTO public.user_roles(user_id, role) VALUES (_target_user_id, _new_role);
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
    VALUES (auth.uid(), 'user', 'role_change', 'user_roles', _target_user_id::text,
      jsonb_build_object('role', coalesce(old_role, 'user')),
      jsonb_build_object('role', _new_role::text));
  RETURN _new_role::text;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, public.app_role) FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(uuid, public.app_role) TO authenticated;