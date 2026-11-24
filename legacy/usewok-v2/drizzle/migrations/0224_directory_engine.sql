CREATE TABLE public.directory_engine_directories (
  resource_id uuid PRIMARY KEY REFERENCES public.delivery_resources(id) ON DELETE CASCADE,
  validated boolean NOT NULL DEFAULT false,
  validated_at timestamptz,
  validated_by uuid,
  note text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.directory_engine_directories TO authenticated;
GRANT ALL ON public.directory_engine_directories TO service_role;
ALTER TABLE public.directory_engine_directories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read directory validation" ON public.directory_engine_directories FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.directory_inventories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  website_url text,
  company_name text,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','researching','ready','needs_attention','failed')),
  stage text NOT NULL DEFAULT 'start',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  assets jsonb NOT NULL DEFAULT '{}'::jsonb,
  mailbox jsonb NOT NULL DEFAULT '{}'::jsonb,
  warnings text[] NOT NULL DEFAULT '{}',
  error text,
  attempts integer NOT NULL DEFAULT 0,
  lease_until timestamptz,
  trigger text NOT NULL DEFAULT 'auto',
  ready_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.directory_inventories TO authenticated;
GRANT ALL ON public.directory_inventories TO service_role;
ALTER TABLE public.directory_inventories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read directory inventories" ON public.directory_inventories FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.directory_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  resource_id uuid NOT NULL REFERENCES public.delivery_resources(id) ON DELETE CASCADE,
  directory_name text NOT NULL,
  status text NOT NULL DEFAULT 'blocked' CHECK (status IN ('blocked','queued','running','success','error','manual','cancelled')),
  blocked_reason text,
  trigger text NOT NULL DEFAULT 'auto',
  session_id text,
  error text,
  resume_note text,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  step_count integer NOT NULL DEFAULT 0,
  ai_calls integer NOT NULL DEFAULT 0,
  public_url text,
  result_note text,
  last_page jsonb,
  attempts integer NOT NULL DEFAULT 0,
  lease_until timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, resource_id)
);
CREATE INDEX directory_runs_status_idx ON public.directory_runs (status, updated_at);
GRANT SELECT ON public.directory_runs TO authenticated;
GRANT ALL ON public.directory_runs TO service_role;
ALTER TABLE public.directory_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read directory runs" ON public.directory_runs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.admin_settings (key, value)
VALUES ('directory_engine', jsonb_build_object('enabled', true, 'auto_since', now()))
ON CONFLICT DO NOTHING;