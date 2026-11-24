-- Per-answer usage shown in the message ⋯ menu (display copy; ai_credit_ledger stays authoritative).
ALTER TABLE public.growth_ai_messages ADD COLUMN IF NOT EXISTS usage jsonb;
COMMENT ON COLUMN public.growth_ai_messages.usage IS 'Display copy of the request that produced this answer: mode, effort, model, ledger_id, credits charged, real cost in credits, billing status. Written server-side.';