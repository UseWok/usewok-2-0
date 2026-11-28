CREATE TABLE public.email_auth_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  expires_at timestamptz NOT NULL,
  resend_after timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX email_auth_challenges_latest_idx ON public.email_auth_challenges (email, created_at DESC);
GRANT ALL ON public.email_auth_challenges TO service_role;
ALTER TABLE public.email_auth_challenges ENABLE ROW LEVEL SECURITY;