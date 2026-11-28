ALTER TABLE public.deliverables DROP CONSTRAINT IF EXISTS deliverables_status_check;
ALTER TABLE public.deliverables ADD CONSTRAINT deliverables_status_check CHECK (status = ANY (ARRAY['planned','preparing','processing','drafting','submitted','in_review','needs_review','approved','scheduled','published','live','failed','cancelled','rejected']));
ALTER TABLE public.deliverables DROP CONSTRAINT IF EXISTS deliverables_channel_check;
ALTER TABLE public.deliverables
  ADD COLUMN IF NOT EXISTS planned_at timestamptz,
  ADD COLUMN IF NOT EXISTS processing_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS agent text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS publication_source text;

-- Social channel library (extensible) and per-workspace enablement.
CREATE TABLE public.social_channels (
  key text PRIMARY KEY,
  name text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  requires_feature text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.social_channels TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.social_channels TO authenticated;
GRANT ALL ON public.social_channels TO service_role;
ALTER TABLE public.social_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in read channels" ON public.social_channels FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff manage channels" ON public.social_channels FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
INSERT INTO public.social_channels(key, name, requires_feature, sort_order) VALUES
  ('linkedin','LinkedIn',NULL,1), ('x','X',NULL,2), ('youtube','YouTube','youtube_launch',3);

CREATE TABLE public.workspace_channels (
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  channel text NOT NULL REFERENCES public.social_channels(key) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (order_id, channel)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workspace_channels TO authenticated;
GRANT ALL ON public.workspace_channels TO service_role;
ALTER TABLE public.workspace_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own channels" ON public.workspace_channels FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));
CREATE POLICY "Staff manage workspace channels" ON public.workspace_channels FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- Publication truth: published/live only with a real public URL; processing timestamp tracked.
CREATE OR REPLACE FUNCTION public.guard_deliverable_publication()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.status IN ('published','live') THEN
    IF coalesce(trim(NEW.public_url), '') = '' THEN
      RAISE EXCEPTION 'A real public URL is required before marking as published or live';
    END IF;
    NEW.published_at := coalesce(NEW.published_at, now());
    NEW.needs_review := false;
  END IF;
  IF NEW.status = 'processing' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'processing') THEN
    NEW.processing_started_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS deliverables_publication_guard ON public.deliverables;
CREATE TRIGGER deliverables_publication_guard BEFORE INSERT OR UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.guard_deliverable_publication();