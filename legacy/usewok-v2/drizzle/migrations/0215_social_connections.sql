CREATE TABLE public.social_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  network text NOT NULL CHECK (network IN ('x','linkedin','mastodon')),
  key_ciphertext text NOT NULL,
  handle text,
  display_name text,
  instance text,
  account_ref text,
  reconnect_required boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, network)
);
GRANT ALL ON public.social_connections TO service_role;
ALTER TABLE public.social_connections ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.social_mastodon_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  instance text NOT NULL,
  redirect_uri text NOT NULL,
  client_id text NOT NULL,
  client_secret text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (instance, redirect_uri)
);
GRANT ALL ON public.social_mastodon_apps TO service_role;
ALTER TABLE public.social_mastodon_apps ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.social_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  item_id uuid NOT NULL,
  network text NOT NULL CHECK (network IN ('x','linkedin','mastodon')),
  url text,
  remote_id text,
  posted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (item_id, network)
);
GRANT ALL ON public.social_posts TO service_role;
ALTER TABLE public.social_posts ENABLE ROW LEVEL SECURITY;