CREATE TABLE public.ai_visibility_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  measured_at timestamptz NOT NULL DEFAULT now(),
  prompt text NOT NULL,
  topic text,
  engine text NOT NULL,
  model text NOT NULL,
  answer text NOT NULL,
  brand_named boolean NOT NULL DEFAULT false,
  position integer,
  competitors text[] NOT NULL DEFAULT '{}',
  urls text[] NOT NULL DEFAULT '{}'
);
CREATE INDEX ai_visibility_responses_order_idx ON public.ai_visibility_responses(order_id, measured_at DESC);
GRANT SELECT ON public.ai_visibility_responses TO authenticated;
GRANT ALL ON public.ai_visibility_responses TO service_role;
ALTER TABLE public.ai_visibility_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their visibility responses" ON public.ai_visibility_responses FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));