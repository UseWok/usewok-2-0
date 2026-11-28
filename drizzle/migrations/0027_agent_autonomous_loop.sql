CREATE TABLE public.agent_job_leases(name text PRIMARY KEY, locked_until timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.agent_job_leases TO service_role;
ALTER TABLE public.agent_job_leases ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.agent_workspace_state(
  workspace_id uuid PRIMARY KEY, user_id uuid NOT NULL,
  paused_reason text, paused_at timestamptz,
  last_scan_at timestamptz, last_article_at timestamptz, last_error text,
  updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.agent_workspace_state TO service_role;
ALTER TABLE public.agent_workspace_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_deliverables ADD COLUMN IF NOT EXISTS dedupe_key text, ADD COLUMN IF NOT EXISTS article_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS workspace_deliverables_dedupe ON public.workspace_deliverables(dedupe_key) WHERE dedupe_key IS NOT NULL;
CREATE OR REPLACE FUNCTION public.try_agent_lease(_name text, _seconds int) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE ok boolean;
BEGIN
  INSERT INTO public.agent_job_leases(name, locked_until) VALUES (_name, now() - interval '1 second') ON CONFLICT (name) DO NOTHING;
  UPDATE public.agent_job_leases SET locked_until = now() + make_interval(secs => _seconds)
   WHERE name = _name AND locked_until < now() RETURNING true INTO ok;
  RETURN coalesce(ok, false);
END $$;
CREATE OR REPLACE FUNCTION public.release_agent_lease(_name text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
  UPDATE public.agent_job_leases SET locked_until = now() - interval '1 second' WHERE name = _name $$;
REVOKE EXECUTE ON FUNCTION public.try_agent_lease(text,int), public.release_agent_lease(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.try_agent_lease(text,int), public.release_agent_lease(text) TO service_role;