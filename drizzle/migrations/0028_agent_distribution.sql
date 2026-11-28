ALTER TABLE public.workspace_deliverables
  ADD COLUMN IF NOT EXISTS channel text,
  ADD COLUMN IF NOT EXISTS external_ref text,
  ADD COLUMN IF NOT EXISTS attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS result jsonb;
CREATE INDEX IF NOT EXISTS workspace_deliverables_due ON public.workspace_deliverables(status, scheduled_for) WHERE status = 'scheduled';