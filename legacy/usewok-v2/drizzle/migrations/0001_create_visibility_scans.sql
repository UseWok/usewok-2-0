CREATE TABLE IF NOT EXISTS public.visibility_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  domain text NOT NULL,
  score integer NOT NULL,
  web_presence integer NOT NULL DEFAULT 0,
  source_diversity integer NOT NULL DEFAULT 0,
  entity_clarity integer NOT NULL DEFAULT 0,
  content_coverage integer NOT NULL DEFAULT 0,
  technical_discoverability integer NOT NULL DEFAULT 0,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  scanned_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS visibility_scans_domain_scanned_idx
  ON public.visibility_scans(domain, scanned_at DESC);

GRANT SELECT ON public.visibility_scans TO authenticated;
GRANT ALL ON public.visibility_scans TO service_role;

ALTER TABLE public.visibility_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own visibility scans"
  ON public.visibility_scans
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);