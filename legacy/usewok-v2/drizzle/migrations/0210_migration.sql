CREATE TABLE IF NOT EXISTS public.ai_visibility_prompt_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  version integer NOT NULL DEFAULT 1,
  policy text NOT NULL DEFAULT 'neutral_prompts_v1',
  status text NOT NULL CHECK (status IN ('ready','needs_context_review')),
  prompts jsonb NOT NULL DEFAULT '[]'::jsonb,
  rejected_count integer NOT NULL DEFAULT 0,
  adapted boolean NOT NULL DEFAULT false,
  context_hash text,
  model text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, version)
);
GRANT SELECT ON public.ai_visibility_prompt_sets TO authenticated;
GRANT ALL ON public.ai_visibility_prompt_sets TO service_role;
ALTER TABLE public.ai_visibility_prompt_sets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their prompt sets" ON public.ai_visibility_prompt_sets
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));
COMMENT ON TABLE public.ai_visibility_prompt_sets IS 'V7.3 locked neutral benchmark prompts (no brand/competitor names); written only by ai-visibility with the service role.';