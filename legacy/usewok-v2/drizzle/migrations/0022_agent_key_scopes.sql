DO $$ DECLARE c text; BEGIN
  FOR c IN SELECT conname FROM pg_constraint WHERE conrelid='public.agent_api_keys'::regclass AND contype='c' AND pg_get_constraintdef(oid) LIKE '%scopes%' LOOP
    EXECUTE format('ALTER TABLE public.agent_api_keys DROP CONSTRAINT %I', c);
  END LOOP;
END $$;
ALTER TABLE public.agent_api_keys ADD CONSTRAINT agent_api_keys_scopes_check CHECK (scopes <@ ARRAY['blog:read','blog:write','blog:publish','blog:media','editorial:write','placements:write','social:write','youtube:write']::text[]);