ALTER TABLE public.client_directory_jobs
  ADD COLUMN IF NOT EXISTS tier text NOT NULL DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS available_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS stripe_checkout_session_id text,
  ADD COLUMN IF NOT EXISTS contact_email text;
CREATE UNIQUE INDEX IF NOT EXISTS client_directory_jobs_session_uniq ON public.client_directory_jobs(stripe_checkout_session_id) WHERE stripe_checkout_session_id IS NOT NULL;