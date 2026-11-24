CREATE TABLE public.agent_api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  key_prefix text NOT NULL CHECK (char_length(key_prefix) BETWEEN 8 AND 24),
  key_hash text NOT NULL UNIQUE CHECK (char_length(key_hash) = 64),
  scopes text[] NOT NULL DEFAULT ARRAY['blog:read','blog:write','blog:publish','blog:media']::text[],
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz,
  expires_at timestamptz,
  revoked_at timestamptz,
  CONSTRAINT agent_api_keys_scopes_allowed CHECK (scopes <@ ARRAY['blog:read','blog:write','blog:publish','blog:media']::text[])
);
GRANT ALL ON public.agent_api_keys TO service_role;
ALTER TABLE public.agent_api_keys ENABLE ROW LEVEL SECURITY;
CREATE INDEX agent_api_keys_active_hash_idx ON public.agent_api_keys (key_hash) WHERE revoked_at IS NULL;
CREATE INDEX agent_api_keys_created_at_idx ON public.agent_api_keys (created_at DESC);
COMMENT ON TABLE public.agent_api_keys IS 'Hashed, revocable, scoped credentials for external AI agents; raw keys are never stored.';