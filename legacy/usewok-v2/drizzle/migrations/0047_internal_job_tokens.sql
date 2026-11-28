CREATE TABLE IF NOT EXISTS public.internal_job_tokens (name text PRIMARY KEY, token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(32), 'hex'), created_at timestamptz NOT NULL DEFAULT now());
REVOKE ALL ON public.internal_job_tokens FROM anon, authenticated;
GRANT ALL ON public.internal_job_tokens TO service_role;
ALTER TABLE public.internal_job_tokens ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.internal_job_tokens IS 'Server-only tokens used by scheduled jobs to call internal functions';