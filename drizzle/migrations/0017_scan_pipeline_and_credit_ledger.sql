CREATE TABLE public.scan_runs(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  url text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','completed','failed','cancelled')),
  model text,
  prompts_target integer NOT NULL DEFAULT 5 CHECK (prompts_target BETWEEN 1 AND 50),
  prompts_done integer NOT NULL DEFAULT 0 CHECK (prompts_done >= 0),
  cost_ceiling_usd numeric(12,8) NOT NULL DEFAULT 0.05 CHECK (cost_ceiling_usd >= 0),
  cost_usd numeric(12,8) NOT NULL DEFAULT 0 CHECK (cost_usd >= 0),
  error text,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  started_at timestamptz,
  finished_at timestamptz
);
GRANT ALL ON public.scan_runs TO service_role;
ALTER TABLE public.scan_runs ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX scan_runs_one_active ON public.scan_runs(workspace_id) WHERE status IN ('queued','running');
CREATE INDEX scan_runs_workspace ON public.scan_runs(workspace_id, created_at DESC);

CREATE TABLE public.scan_observations(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id uuid NOT NULL REFERENCES public.scan_runs(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  prompt text NOT NULL,
  model text NOT NULL,
  response_text text,
  status text NOT NULL DEFAULT 'ok' CHECK (status IN ('ok','failed')),
  mentions_brand boolean,
  sentiment numeric(5,2),
  position integer,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  competitor_domain text,
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  cost_usd numeric(12,8) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.scan_observations TO service_role;
ALTER TABLE public.scan_observations ENABLE ROW LEVEL SECURITY;
CREATE INDEX scan_obs_workspace_time ON public.scan_observations(workspace_id, created_at DESC);
CREATE INDEX scan_obs_run ON public.scan_observations(run_id);

CREATE TABLE public.ai_credit_ledger(
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  request_id text NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind IN ('chat','scan')),
  model text NOT NULL,
  prompt_tokens integer NOT NULL DEFAULT 0,
  completion_tokens integer NOT NULL DEFAULT 0,
  cost_usd numeric(14,8) NOT NULL DEFAULT 0,
  credits numeric(16,6) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_credit_ledger TO service_role;
ALTER TABLE public.ai_credit_ledger ENABLE ROW LEVEL SECURITY;
CREATE INDEX ai_ledger_workspace_time ON public.ai_credit_ledger(workspace_id, created_at DESC);