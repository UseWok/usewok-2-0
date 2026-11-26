CREATE TABLE public.publication_policies (
  user_id uuid PRIMARY KEY,
  mode text NOT NULL DEFAULT 'manual' CHECK (mode IN ('manual','window','autopilot')),
  review_hours integer NOT NULL DEFAULT 48 CHECK (review_hours IN (24,48,72)),
  consent_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.publication_policies TO service_role;
ALTER TABLE public.publication_policies ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.publication_policies IS 'AI Strategist Human Review policy per account; written only through /api/strategist/policy (service role).';