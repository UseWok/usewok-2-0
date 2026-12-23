CREATE TABLE public.app_records (
  id text PRIMARY KEY,
  entity text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by text,
  created_by_id uuid,
  created_date timestamptz NOT NULL DEFAULT now(),
  updated_date timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX app_records_entity_created_idx ON public.app_records (entity, created_date DESC);
CREATE INDEX app_records_entity_updated_idx ON public.app_records (entity, updated_date DESC);
CREATE INDEX app_records_entity_user_idx ON public.app_records (entity, (data->>'user_id'));
CREATE INDEX app_records_entity_workspace_idx ON public.app_records (entity, (data->>'workspace_id'));
GRANT ALL ON public.app_records TO service_role;
ALTER TABLE public.app_records ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.app_sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX app_sessions_user_idx ON public.app_sessions (user_id);
GRANT ALL ON public.app_sessions TO service_role;
ALTER TABLE public.app_sessions ENABLE ROW LEVEL SECURITY;

-- Atomic partial update of one record; applies only while the record still holds the expected values.
CREATE FUNCTION public.app_record_patch(_entity text, _id text, _set jsonb, _unset text[], _expect jsonb)
RETURNS SETOF public.app_records
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  UPDATE public.app_records
     SET data = (data || coalesce(_set, '{}'::jsonb)) - coalesce(_unset, '{}'::text[]),
         updated_date = now()
   WHERE id = _id AND entity = _entity AND (_expect IS NULL OR data @> _expect)
  RETURNING *;
$$;
REVOKE ALL ON FUNCTION public.app_record_patch(text, text, jsonb, text[], jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.app_record_patch(text, text, jsonb, text[], jsonb) TO service_role;

-- Resolves an app session to its account and role in one call; extends the session while it is used.
CREATE FUNCTION public.app_session_user(_hash text)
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
    UPDATE public.app_sessions SET last_seen_at = now(), expires_at = now() + interval '30 days' WHERE token_hash = _hash;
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