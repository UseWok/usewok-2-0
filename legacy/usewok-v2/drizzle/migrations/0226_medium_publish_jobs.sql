CREATE TABLE public.medium_publish_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL,
  revision integer NOT NULL DEFAULT 0,
  user_id uuid NOT NULL,
  order_id uuid,
  title text NOT NULL,
  brand text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','success','needs_review','auth_required','published_unverified','failed','cancelled')),
  stage text,
  trigger text NOT NULL DEFAULT 'auto',
  session_id text,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  step_count integer NOT NULL DEFAULT 0,
  ai_calls integer NOT NULL DEFAULT 0,
  draft_url text,
  medium_url text,
  error text,
  attempts integer NOT NULL DEFAULT 0,
  scheduled_at timestamptz NOT NULL DEFAULT now(),
  lease_until timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_id, revision)
);
CREATE INDEX medium_publish_jobs_due ON public.medium_publish_jobs (status, scheduled_at);
GRANT SELECT ON public.medium_publish_jobs TO authenticated;
GRANT ALL ON public.medium_publish_jobs TO service_role;
ALTER TABLE public.medium_publish_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read Medium jobs" ON public.medium_publish_jobs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));