CREATE TABLE public.deliverables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  customer_id uuid NOT NULL,
  category text NOT NULL CHECK (category IN ('authority','editorial','aeo_seo','social')),
  type text NOT NULL CHECK (type IN ('directory','backlink','editorial_article','aeo_article','seo_article','long_term_seo','linkedin_post','x_post','youtube_video','youtube_short')),
  channel text CHECK (channel IS NULL OR channel IN ('linkedin','x','youtube')),
  title text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'drafting' CHECK (status IN ('preparing','drafting','submitted','in_review','needs_review','approved','scheduled','published','live','rejected')),
  content text,
  public_url text,
  review_url text,
  image_url text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  needs_review boolean NOT NULL DEFAULT false,
  customer_visible boolean NOT NULL DEFAULT true,
  customer_feedback text,
  idempotency_key text UNIQUE,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_deliverables_workspace ON public.deliverables(workspace_id, category);
CREATE INDEX idx_deliverables_customer ON public.deliverables(customer_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.deliverables TO authenticated;
GRANT ALL ON public.deliverables TO service_role;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own deliverables" ON public.deliverables FOR SELECT TO authenticated USING (customer_id = auth.uid() AND customer_visible);
CREATE POLICY "Staff manage deliverables" ON public.deliverables FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE TRIGGER deliverables_touch BEFORE UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  actor_type text NOT NULL CHECK (actor_type IN ('admin','customer','agent','system')),
  actor_id text,
  event_type text NOT NULL,
  deliverable_id uuid REFERENCES public.deliverables(id) ON DELETE SET NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  customer_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_activity_workspace ON public.activity_events(workspace_id, created_at DESC);
GRANT SELECT, INSERT ON public.activity_events TO authenticated;
GRANT ALL ON public.activity_events TO service_role;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own activity" ON public.activity_events FOR SELECT TO authenticated USING (customer_visible AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = workspace_id AND o.customer_id = auth.uid()));
CREATE POLICY "Staff manage activity" ON public.activity_events FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- Log every deliverable change automatically, whoever makes it.
CREATE OR REPLACE FUNCTION public.log_deliverable_activity() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE kind text := coalesce(nullif(current_setting('app.actor_type', true), ''), CASE WHEN auth.uid() IS NULL THEN 'system' WHEN public.is_staff(auth.uid()) THEN 'admin' ELSE 'customer' END);
DECLARE who text := coalesce(nullif(current_setting('app.actor_id', true), ''), auth.uid()::text);
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, deliverable_id, metadata)
      VALUES (NEW.workspace_id, kind, who, 'deliverable.created', NEW.id, jsonb_build_object('type', NEW.type, 'status', NEW.status));
  ELSE
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, deliverable_id, metadata)
        VALUES (NEW.workspace_id, kind, who, CASE WHEN NEW.status IN ('published','live') THEN 'deliverable.published' WHEN NEW.status = 'approved' THEN 'article.approved' ELSE 'deliverable.status_changed' END, NEW.id, jsonb_build_object('from', OLD.status, 'to', NEW.status));
    END IF;
    IF NEW.type LIKE 'youtube_%' AND NEW.public_url IS DISTINCT FROM OLD.public_url AND NEW.public_url IS NOT NULL THEN
      INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, deliverable_id, metadata)
        VALUES (NEW.workspace_id, kind, who, 'youtube.url_added', NEW.id, '{}'::jsonb);
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER deliverables_activity AFTER INSERT OR UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.log_deliverable_activity();

CREATE OR REPLACE FUNCTION public.review_deliverable(_id uuid, _decision text, _feedback text DEFAULT NULL)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _row public.deliverables;
BEGIN
  IF _decision NOT IN ('approve','request_changes') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  SELECT * INTO _row FROM public.deliverables WHERE id = _id AND customer_id = auth.uid() AND customer_visible;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  IF _row.status <> 'needs_review' THEN RAISE EXCEPTION 'not awaiting review'; END IF;
  UPDATE public.deliverables SET status = CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END,
    needs_review = false, customer_feedback = left(_feedback, 2000) WHERE id = _id;
  RETURN CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END;
END $$;
REVOKE ALL ON FUNCTION public.review_deliverable(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_deliverable(uuid, text, text) TO authenticated;

COMMENT ON TABLE public.content_items IS 'DEPRECATED: replaced by deliverables';