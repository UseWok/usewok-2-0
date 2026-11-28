CREATE TABLE public.ai_visibility_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  measured_at timestamptz NOT NULL DEFAULT now(),
  score integer NOT NULL CHECK (score BETWEEN 0 AND 100),
  prompts integer NOT NULL,
  mentions integer NOT NULL,
  competitors jsonb NOT NULL DEFAULT '[]'::jsonb,
  model text
);
CREATE INDEX ai_visibility_scans_order_idx ON public.ai_visibility_scans(order_id, measured_at DESC);
GRANT SELECT ON public.ai_visibility_scans TO authenticated;
GRANT ALL ON public.ai_visibility_scans TO service_role;
ALTER TABLE public.ai_visibility_scans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their visibility scans" ON public.ai_visibility_scans FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));