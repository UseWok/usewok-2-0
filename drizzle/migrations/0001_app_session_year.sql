CREATE OR REPLACE FUNCTION public.app_session_user(_hash text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  s public.app_sessions;
  u record;
BEGIN
  SELECT * INTO s FROM public.app_sessions WHERE token_hash = _hash AND expires_at > now();
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT id, email, created_at, raw_user_meta_data, raw_app_meta_data, banned_until
    INTO u FROM auth.users WHERE id = s.user_id;
  IF NOT FOUND OR (u.banned_until IS NOT NULL AND u.banned_until > now()) THEN RETURN NULL; END IF;
  IF s.last_seen_at < now() - interval '1 hour' THEN
    UPDATE public.app_sessions SET last_seen_at = now(), expires_at = now() + interval '365 days' WHERE token_hash = _hash;
  END IF;
  RETURN jsonb_build_object(
    'id', u.id, 'email', u.email, 'created_at', u.created_at,
    'user_metadata', coalesce(u.raw_user_meta_data, '{}'::jsonb),
    'app_metadata', coalesce(u.raw_app_meta_data, '{}'::jsonb),
    'admin', EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = u.id AND r.role IN ('admin', 'owner'))
  );
END;
$$;
REVOKE ALL ON FUNCTION public.app_session_user(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.app_session_user(text) TO service_role;