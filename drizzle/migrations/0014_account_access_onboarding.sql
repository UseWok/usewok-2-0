CREATE TABLE public.onboarding_state (user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, answers jsonb NOT NULL DEFAULT '{}'::jsonb, step integer NOT NULL DEFAULT 0 CHECK (step BETWEEN 0 AND 5), completed_at timestamptz, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.onboarding_state TO authenticated;
GRANT ALL ON public.onboarding_state TO service_role;
ALTER TABLE public.onboarding_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads onboarding" ON public.onboarding_state FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE TABLE public.revoked_sessions (session_id uuid PRIMARY KEY, user_id uuid NOT NULL, expires_at timestamptz NOT NULL, revoked_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.revoked_sessions TO service_role;
ALTER TABLE public.revoked_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX revoked_sessions_user ON public.revoked_sessions(user_id);