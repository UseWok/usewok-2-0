ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS started_at timestamptz;
ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS ready_at timestamptz;
ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS approved_at timestamptz;
ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS created_by_type text;
ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS created_by_id text;

CREATE OR REPLACE FUNCTION public.apply_deliverable_lifecycle()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IN ('preparing','processing','drafting') AND NEW.started_at IS NULL THEN
    NEW.started_at := now();
  END IF;
  IF NEW.status = 'needs_review' AND NEW.ready_at IS NULL THEN
    NEW.ready_at := now();
  END IF;
  IF NEW.status = 'approved' AND NEW.approved_at IS NULL THEN
    NEW.approved_at := now();
  END IF;
  IF NEW.status IN ('published','live') AND NEW.published_at IS NULL THEN
    NEW.published_at := now();
  END IF;
  IF NEW.created_by_type IS NULL THEN
    NEW.created_by_type := coalesce(nullif(current_setting('app.actor_type', true), ''), CASE WHEN auth.uid() IS NULL THEN 'system' WHEN public.is_staff(auth.uid()) THEN 'admin' ELSE 'customer' END);
  END IF;
  IF NEW.created_by_id IS NULL THEN
    NEW.created_by_id := coalesce(nullif(current_setting('app.actor_id', true), ''), auth.uid()::text);
  END IF;
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS deliverables_lifecycle ON public.deliverables;
CREATE TRIGGER deliverables_lifecycle
BEFORE INSERT OR UPDATE OF status ON public.deliverables
FOR EACH ROW EXECUTE FUNCTION public.apply_deliverable_lifecycle();

CREATE OR REPLACE FUNCTION public.log_deliverable_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  kind text := coalesce(nullif(current_setting('app.actor_type', true), ''), CASE WHEN auth.uid() IS NULL THEN 'system' WHEN public.is_staff(auth.uid()) THEN 'admin' ELSE 'customer' END);
  who text := coalesce(nullif(current_setting('app.actor_id', true), ''), auth.uid()::text);
  event_name text;
  target text;
BEGIN
  target := coalesce(NEW.public_url, NEW.review_url);
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, deliverable_id, metadata)
    VALUES (NEW.workspace_id, kind, who, 'deliverable.created', NEW.id, jsonb_build_object('title', NEW.title, 'type', NEW.type, 'category', NEW.category, 'status', NEW.status, 'target_url', target));
  ELSIF NEW.status IS DISTINCT FROM OLD.status OR NEW.public_url IS DISTINCT FROM OLD.public_url OR NEW.review_url IS DISTINCT FROM OLD.review_url THEN
    event_name := CASE
      WHEN NEW.status IN ('published','live') THEN 'deliverable.published'
      WHEN NEW.status = 'approved' THEN 'deliverable.approved'
      WHEN NEW.status = 'needs_review' THEN 'deliverable.ready_for_review'
      ELSE 'deliverable.status_changed'
    END;
    INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, deliverable_id, metadata)
    VALUES (NEW.workspace_id, kind, who, event_name, NEW.id, jsonb_build_object('title', NEW.title, 'type', NEW.type, 'category', NEW.category, 'from', OLD.status, 'to', NEW.status, 'target_url', target));

    IF NEW.status IN ('needs_review','published','live') THEN
      INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
      SELECT o.customer_id, NEW.workspace_id, event_name,
        CASE WHEN NEW.status = 'needs_review' THEN NEW.title || ' is ready for review' ELSE NEW.title || ' is now live' END,
        CASE WHEN NEW.status = 'needs_review' THEN 'Open your workspace to review it.' ELSE 'Your published link is available.' END,
        CASE WHEN NEW.status = 'needs_review' THEN coalesce(NEW.review_url, '/app/' || CASE NEW.category WHEN 'authority' THEN 'proof' WHEN 'aeo_seo' THEN 'articles' WHEN 'social' THEN 'social' ELSE 'editorial' END || '?item=' || NEW.id::text) ELSE coalesce(NEW.public_url, '/app/impact') END
      FROM public.orders o WHERE o.id = NEW.workspace_id AND o.customer_id IS NOT NULL;
    END IF;
  END IF;
  RETURN NEW;
END
$$;

CREATE OR REPLACE FUNCTION public.log_delivery_item_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE event_name text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_events(workspace_id, actor_type, event_type, metadata)
    VALUES (NEW.order_id, 'system', 'placement.created', jsonb_build_object('title', NEW.title, 'status', NEW.status, 'target_url', NEW.proof_url));
  ELSIF NEW.status IS DISTINCT FROM OLD.status OR NEW.proof_url IS DISTINCT FROM OLD.proof_url THEN
    event_name := CASE WHEN NEW.status IN ('delivered','verified') THEN 'placement.live' ELSE 'placement.status_changed' END;
    INSERT INTO public.activity_events(workspace_id, actor_type, event_type, metadata)
    VALUES (NEW.order_id, CASE WHEN auth.uid() IS NOT NULL AND public.is_staff(auth.uid()) THEN 'admin' ELSE 'system' END, event_name, jsonb_build_object('title', NEW.title, 'from', OLD.status, 'to', NEW.status, 'target_url', NEW.proof_url));
    IF NEW.status IN ('delivered','verified') AND NEW.proof_url IS NOT NULL THEN
      INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
      SELECT o.customer_id, NEW.order_id, event_name, NEW.title || ' is now live', 'Your placement link is available.', NEW.proof_url
      FROM public.orders o WHERE o.id = NEW.order_id AND o.customer_id IS NOT NULL;
    END IF;
  END IF;
  RETURN NEW;
END
$$;

DROP TRIGGER IF EXISTS delivery_items_activity ON public.order_delivery_items;
CREATE TRIGGER delivery_items_activity
AFTER INSERT OR UPDATE OF status, proof_url ON public.order_delivery_items
FOR EACH ROW EXECUTE FUNCTION public.log_delivery_item_activity();