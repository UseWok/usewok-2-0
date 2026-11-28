ALTER TABLE public.delivery_resources
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS submission_url text,
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS region text NOT NULL DEFAULT 'Global',
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS industry_tags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS priority integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS domain_rating integer,
  ADD COLUMN IF NOT EXISTS normalized_name text,
  ADD COLUMN IF NOT EXISTS domain text,
  ADD COLUMN IF NOT EXISTS logo_url text;

CREATE OR REPLACE FUNCTION public.normalize_resource()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.normalized_name := regexp_replace(lower(coalesce(NEW.name,'')), '[^a-z0-9]', '', 'g');
  NEW.domain := nullif(regexp_replace(lower(split_part(regexp_replace(coalesce(NEW.website_url, NEW.submission_url, NEW.destination_url, ''), '^[a-z]+://', '', 'i'), '/', 1)), '^www\.', ''), '');
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS delivery_resources_normalize ON public.delivery_resources;
CREATE TRIGGER delivery_resources_normalize BEFORE INSERT OR UPDATE ON public.delivery_resources FOR EACH ROW EXECUTE FUNCTION public.normalize_resource();

ALTER TABLE public.organizations ADD COLUMN IF NOT EXISTS target_market text;

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pack_override text
  CHECK (pack_override IS NULL OR pack_override IN ('free','starter','pro','business'));

CREATE TABLE IF NOT EXISTS public.social_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  name text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  requires_feature text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.social_channels TO authenticated;
GRANT ALL ON public.social_channels TO service_role;
ALTER TABLE public.social_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage social channels" ON public.social_channels FOR ALL TO authenticated
  USING ((select public.is_staff((select auth.uid())))) WITH CHECK ((select public.is_staff((select auth.uid()))));
INSERT INTO public.social_channels(key,name,sort_order) VALUES ('medium','Medium',1),('hashnode','Hashnode',2),('substack','Substack',3),('linkedin','LinkedIn',4),('x','X',5),('reddit','Reddit',6) ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.workspace_deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('article','social','directory','mention')),
  title text NOT NULL DEFAULT '',
  url text,
  platform text,
  resource_id uuid REFERENCES public.delivery_resources(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','published','cancelled')),
  scheduled_for timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  source text NOT NULL DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS workspace_deliverables_ws_idx ON public.workspace_deliverables(workspace_id, scheduled_for);
CREATE INDEX IF NOT EXISTS workspace_deliverables_user_idx ON public.workspace_deliverables(user_id);
CREATE INDEX IF NOT EXISTS workspace_deliverables_res_idx ON public.workspace_deliverables(resource_id);
GRANT ALL ON public.workspace_deliverables TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workspace_deliverables TO authenticated;
ALTER TABLE public.workspace_deliverables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage deliverables" ON public.workspace_deliverables FOR ALL TO authenticated
  USING ((select public.is_staff((select auth.uid())))) WITH CHECK ((select public.is_staff((select auth.uid()))));

CREATE OR REPLACE FUNCTION public.assign_directories(_order_id uuid, _resource_ids uuid[] DEFAULT NULL, _count integer DEFAULT 10)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o record; ws uuid; dur int; st timestamptz; c int;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown order'; END IF;
  SELECT workspace_id INTO ws FROM public.profiles WHERE id = o.customer_id;
  IF ws IS NULL THEN RAISE EXCEPTION 'No workspace'; END IF;
  dur := greatest(1, coalesce(ceil(extract(epoch FROM (o.ends_at - coalesce(o.starts_at, o.purchased_at))) / 86400.0)::int, 30));
  st := date_trunc('day', coalesce(o.starts_at, o.purchased_at, now()));
  WITH pick AS (
    SELECT d.* FROM public.delivery_resources d
    WHERE d.resource_type = 'directory' AND d.active AND d.quality_status = 'approved'
      AND d.id NOT IN (SELECT resource_id FROM public.workspace_deliverables WHERE workspace_id = ws AND resource_id IS NOT NULL AND status <> 'cancelled')
      AND (_resource_ids IS NULL OR d.id = ANY(_resource_ids))
    ORDER BY d.priority DESC, d.domain_rating DESC NULLS LAST, d.name
    LIMIT CASE WHEN _resource_ids IS NOT NULL THEN 1000 ELSE greatest(1, least(_count, 500)) END
  ), n AS (SELECT p.*, (row_number() OVER () - 1)::int AS i, count(*) OVER ()::int AS total FROM pick p)
  INSERT INTO public.workspace_deliverables(user_id, workspace_id, kind, title, platform, resource_id, scheduled_for, source)
  SELECT o.customer_id, ws, 'directory', 'Directory listing', 'directory', n.id,
    st + make_interval(days => CASE WHEN total <= 1 THEN 0 ELSE floor(i * dur::numeric / total)::int END, hours => 9 + (i % 8)), 'manual'
  FROM n;
  GET DIAGNOSTICS c = ROW_COUNT;
  RETURN c;
END $$;
REVOKE ALL ON FUNCTION public.assign_directories(uuid, uuid[], integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.assign_directories(uuid, uuid[], integer) TO authenticated;