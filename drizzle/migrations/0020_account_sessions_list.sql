CREATE OR REPLACE FUNCTION public.account_sessions(_user uuid)
RETURNS TABLE(id uuid, user_agent text, ip text, last_activity timestamptz, not_after timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, auth AS $$
  SELECT s.id, s.user_agent, host(s.ip), COALESCE(s.refreshed_at::timestamptz, s.updated_at, s.created_at), s.not_after
  FROM auth.sessions s
  WHERE s.user_id = _user
    AND (s.not_after IS NULL OR s.not_after > now())
    AND NOT EXISTS (SELECT 1 FROM public.revoked_sessions r WHERE r.session_id = s.id)
  ORDER BY 4 DESC NULLS LAST
  LIMIT 50
$$;
REVOKE ALL ON FUNCTION public.account_sessions(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_sessions(uuid) TO service_role;