ALTER TABLE public.ai_visibility_prompt_sets ADD COLUMN IF NOT EXISTS audit jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.ai_visibility_scans ADD COLUMN IF NOT EXISTS method text;
ALTER TABLE public.ai_visibility_scans ADD COLUMN IF NOT EXISTS prompt_set_id uuid;
COMMENT ON COLUMN public.ai_visibility_scans.method IS 'Measurement method (api_no_web_v1 = legacy prompt + listing directive; api_no_web_v2 = exact buyer prompt). Null = v1.';
COMMENT ON COLUMN public.ai_visibility_prompt_sets.audit IS 'Selection lineage: candidate count, judge stats, coverage, rejected samples with reasons.';
DELETE FROM public.ai_visibility_prompt_sets WHERE NOT EXISTS (SELECT 1 FROM public.ai_visibility_scans s WHERE s.prompt_set_id = ai_visibility_prompt_sets.id);