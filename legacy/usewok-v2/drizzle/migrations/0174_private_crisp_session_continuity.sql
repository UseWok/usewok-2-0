CREATE TABLE public.support_chat_sessions (
  user_id uuid PRIMARY KEY,
  continuity_token text NOT NULL UNIQUE DEFAULT (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.support_chat_sessions TO service_role;
REVOKE ALL ON public.support_chat_sessions FROM anon, authenticated;
ALTER TABLE public.support_chat_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY support_chat_service_only ON public.support_chat_sessions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE FUNCTION public.get_support_chat_session() RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE caller uuid := auth.uid(); result text;
BEGIN
  IF caller IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  INSERT INTO public.support_chat_sessions (user_id) VALUES (caller) ON CONFLICT (user_id) DO NOTHING;
  SELECT continuity_token INTO result FROM public.support_chat_sessions WHERE user_id = caller;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_support_chat_session() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_support_chat_session() TO authenticated;
COMMENT ON TABLE public.support_chat_sessions IS 'Server-owned private random Crisp continuity handles. No browser account IDs or editable profile identity; tokens are bearer secrets and never logged.';