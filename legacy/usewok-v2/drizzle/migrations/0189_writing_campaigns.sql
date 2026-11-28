CREATE TABLE public.writing_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Untitled campaign' CHECK (char_length(name) BETWEEN 1 AND 80),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1200),
  keywords text[] NOT NULL DEFAULT '{}' CHECK (cardinality(keywords) <= 40),
  audience text CHECK (audience IS NULL OR char_length(audience) <= 240),
  avoid text CHECK (avoid IS NULL OR char_length(avoid) <= 400),
  language text CHECK (language IS NULL OR char_length(language) <= 40),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','ready','paused')),
  articles_count integer NOT NULL DEFAULT 0,
  posts_count integer NOT NULL DEFAULT 0,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX writing_campaigns_scope_idx ON public.writing_campaigns (user_id, order_id);

GRANT SELECT, DELETE ON public.writing_campaigns TO authenticated;
GRANT INSERT (user_id, order_id, name, description, keywords, audience, avoid, language, status) ON public.writing_campaigns TO authenticated;
GRANT UPDATE (name, description, keywords, audience, avoid, language, status) ON public.writing_campaigns TO authenticated;
GRANT ALL ON public.writing_campaigns TO service_role;

ALTER TABLE public.writing_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their campaigns" ON public.writing_campaigns FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners create campaigns in their workspaces" ON public.writing_campaigns FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND (order_id IS NULL OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid())));
CREATE POLICY "Owners edit their campaigns" ON public.writing_campaigns FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete their campaigns" ON public.writing_campaigns FOR DELETE TO authenticated USING (user_id = auth.uid());

-- One rule, server side: paused stays paused; otherwise ready = name + description >= 40 chars + >= 3 keywords.
CREATE OR REPLACE FUNCTION public.writing_campaign_normalize()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE k text; seen text[] := '{}'; out text[] := '{}';
BEGIN
  NEW.name := left(btrim(coalesce(NEW.name, '')), 80);
  IF NEW.name = '' THEN NEW.name := 'Untitled campaign'; END IF;
  NEW.description := coalesce(NEW.description, '');
  NEW.audience := nullif(btrim(coalesce(NEW.audience, '')), '');
  NEW.avoid := nullif(btrim(coalesce(NEW.avoid, '')), '');
  FOREACH k IN ARRAY coalesce(NEW.keywords, '{}') LOOP
    k := left(btrim(k), 80);
    IF k <> '' AND NOT (lower(k) = ANY (seen)) THEN seen := seen || lower(k); out := out || k; END IF;
  END LOOP;
  NEW.keywords := out[1:40];
  IF NEW.status IS DISTINCT FROM 'paused' THEN
    NEW.status := CASE WHEN char_length(btrim(NEW.name)) >= 1 AND char_length(btrim(NEW.description)) >= 40 AND cardinality(NEW.keywords) >= 3 THEN 'ready' ELSE 'draft' END;
  END IF;
  IF TG_OP = 'INSERT' OR (NEW.name, NEW.description, NEW.keywords, NEW.audience, NEW.avoid, NEW.language, NEW.status)
     IS DISTINCT FROM (OLD.name, OLD.description, OLD.keywords, OLD.audience, OLD.avoid, OLD.language, OLD.status) THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER writing_campaign_normalize BEFORE INSERT OR UPDATE ON public.writing_campaigns
  FOR EACH ROW EXECUTE FUNCTION public.writing_campaign_normalize();