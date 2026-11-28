-- V7.3: analysis-only snapshot of the deterministic brand_visibility_index_v1 (no commercial data).
ALTER TABLE public.ai_visibility_scans ADD COLUMN IF NOT EXISTS visibility_index jsonb;
COMMENT ON COLUMN public.ai_visibility_scans.visibility_index IS 'brand_visibility_index_v1 snapshot computed from stored responses only; raw score/mentions columns stay unchanged.';