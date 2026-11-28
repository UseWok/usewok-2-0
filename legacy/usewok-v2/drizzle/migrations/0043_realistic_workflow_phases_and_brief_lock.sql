ALTER TABLE public.order_delivery_items ADD COLUMN IF NOT EXISTS phase text, ADD COLUMN IF NOT EXISTS phase_changed_at timestamptz;
ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS phase text, ADD COLUMN IF NOT EXISTS phase_changed_at timestamptz;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS brief_locked_at timestamptz;

-- Backfill phases for work already in motion
UPDATE public.order_delivery_items SET phase = CASE status WHEN 'in_progress' THEN 'preparing_submission' WHEN 'submitted' THEN 'submitted' WHEN 'delivered' THEN 'live' WHEN 'verified' THEN 'live' ELSE 'scheduled' END, phase_changed_at = coalesce(processing_started_at, updated_at) WHERE phase IS NULL;
UPDATE public.deliverables SET phase = CASE WHEN status IN ('preparing','processing') THEN (CASE WHEN category='authority' THEN 'researching_targets' ELSE 'researching' END) WHEN status='drafting' THEN 'writing' WHEN status IN ('needs_review','in_review') THEN 'ready_for_review' WHEN status='submitted' THEN 'submitted' WHEN status IN ('published','live') THEN 'live' ELSE 'scheduled' END, phase_changed_at = coalesce(processing_started_at, updated_at) WHERE phase IS NULL;

-- Workflow kind and next step (NULL = final in-house step reached)
CREATE OR REPLACE FUNCTION public.workflow_kind(_category text, _type text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN _category = 'authority' OR _type IN ('directory','backlink') THEN 'placement'
              WHEN _type IN ('youtube_video','youtube_short') THEN 'video'
              WHEN _category = 'social' THEN 'social' ELSE 'article' END
$$;
CREATE OR REPLACE FUNCTION public.workflow_first(_kind text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE _kind WHEN 'placement' THEN 'researching_targets' WHEN 'social' THEN 'researching_angle' ELSE 'researching' END
$$;
CREATE OR REPLACE FUNCTION public.workflow_next(_kind text, _phase text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE _kind
    WHEN 'placement' THEN CASE _phase WHEN 'researching_targets' THEN 'preparing_submission' WHEN 'preparing_submission' THEN 'submitted' END
    WHEN 'article' THEN CASE _phase WHEN 'researching' THEN 'writing' WHEN 'writing' THEN 'creating_image' WHEN 'creating_image' THEN 'ready_for_review' END
    WHEN 'social' THEN CASE _phase WHEN 'researching_angle' THEN 'drafting' WHEN 'drafting' THEN 'creating_image' WHEN 'creating_image' THEN 'ready_for_review' END
    WHEN 'video' THEN CASE _phase WHEN 'researching' THEN 'scripting' WHEN 'scripting' THEN 'producing' WHEN 'producing' THEN 'editing' WHEN 'editing' THEN 'ready_for_review' END
  END
$$;
-- Each step lasts between 20 and 60 minutes, stable per item and step
CREATE OR REPLACE FUNCTION public.workflow_step_minutes(_id uuid, _phase text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT 20 + (abs(hashtext(_id::text || coalesce(_phase,''))) % 41)
$$;

CREATE OR REPLACE FUNCTION public.order_work_open(_order_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.orders o WHERE o.id = _order_id AND (o.brief_locked_at IS NOT NULL OR coalesce(o.starts_at, o.purchased_at, o.created_at) <= now() - interval '48 hours'))
$$;

-- Starts due work (all orders when _order_id is null)
CREATE OR REPLACE FUNCTION public.start_due_work(_order_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c int; c2 int;
BEGIN
  UPDATE public.order_delivery_items i SET status = 'in_progress', processing_started_at = now(), phase = 'researching_targets', phase_changed_at = now()
  WHERE i.status IN ('scheduled','ready') AND i.scheduled_for <= now() AND (_order_id IS NULL OR i.order_id = _order_id) AND public.order_work_open(i.order_id);
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.deliverables d SET status = 'preparing', processing_started_at = coalesce(d.processing_started_at, now()), phase = public.workflow_first(public.workflow_kind(d.category, d.type)), phase_changed_at = now()
  WHERE d.status = 'planned' AND d.planned_at IS NOT NULL AND d.planned_at <= now() AND (_order_id IS NULL OR d.workspace_id = _order_id) AND public.order_work_open(d.workspace_id);
  GET DIAGNOSTICS c2 = ROW_COUNT;
  RETURN c + c2;
END $$;
REVOKE EXECUTE ON FUNCTION public.start_due_work(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.promote_ready_items() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c int; c2 int; c3 int;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  c := public.start_due_work(NULL);
  -- Placements: advance through realistic steps, end at Submitted (Live only with proof)
  UPDATE public.order_delivery_items i SET
    phase = public.workflow_next('placement', i.phase), phase_changed_at = now(),
    status = CASE WHEN public.workflow_next('placement', i.phase) = 'submitted' THEN 'submitted' ELSE i.status END
  WHERE i.status = 'in_progress' AND public.workflow_next('placement', coalesce(i.phase,'preparing_submission')) IS NOT NULL
    AND coalesce(i.phase_changed_at, i.processing_started_at, i.updated_at) <= now() - make_interval(mins => public.workflow_step_minutes(i.id, i.phase));
  UPDATE public.order_delivery_items SET phase = 'preparing_submission' WHERE status = 'in_progress' AND phase IS NULL;
  GET DIAGNOSTICS c2 = ROW_COUNT;
  -- Deliverables
  UPDATE public.deliverables d SET
    phase = n.next_phase, phase_changed_at = now(),
    status = CASE WHEN n.next_phase = 'ready_for_review' THEN 'needs_review' WHEN n.next_phase = 'submitted' THEN 'submitted' WHEN n.next_phase IN ('writing','drafting','scripting','producing','editing','creating_image') THEN 'drafting' ELSE d.status END,
    needs_review = CASE WHEN n.next_phase = 'ready_for_review' THEN true ELSE d.needs_review END
  FROM (SELECT x.id, public.workflow_next(public.workflow_kind(x.category, x.type), x.phase) AS next_phase FROM public.deliverables x WHERE x.status IN ('preparing','drafting','processing')) n
  WHERE d.id = n.id AND n.next_phase IS NOT NULL
    AND coalesce(d.phase_changed_at, d.processing_started_at, d.updated_at) <= now() - make_interval(mins => public.workflow_step_minutes(d.id, d.phase));
  GET DIAGNOSTICS c3 = ROW_COUNT;
  WITH done AS (
    UPDATE public.orders o SET fulfillment_status = 'completed' WHERE fulfillment_status = 'active'
      AND NOT EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id AND i.status NOT IN ('delivered','verified','cancelled'))
      AND EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id)
    RETURNING o.id, o.customer_id)
  INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
  SELECT customer_id, id, 'plan_completed', 'Plan completed', 'All deliveries in your plan are complete.', '/app/impact' FROM done WHERE customer_id IS NOT NULL;
  RETURN c + c2 + c3;
END $$;

-- Activity for step changes that keep the same status (status changes are already logged)
CREATE OR REPLACE FUNCTION public.log_workflow_phase() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.phase IS DISTINCT FROM OLD.phase AND NEW.phase IS NOT NULL AND NEW.status = OLD.status THEN
    IF TG_TABLE_NAME = 'order_delivery_items' THEN
      INSERT INTO public.activity_events(workspace_id, actor_type, event_type, metadata, customer_visible)
      VALUES (NEW.order_id, 'system', 'work.phase', jsonb_build_object('title', NEW.title, 'phase', NEW.phase), NEW.customer_visible);
    ELSE
      INSERT INTO public.activity_events(workspace_id, deliverable_id, actor_type, event_type, metadata, customer_visible)
      VALUES (NEW.workspace_id, NEW.id, 'system', 'work.phase', jsonb_build_object('title', NEW.title, 'phase', NEW.phase), NEW.customer_visible);
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS delivery_items_phase_activity ON public.order_delivery_items;
CREATE TRIGGER delivery_items_phase_activity AFTER UPDATE OF phase ON public.order_delivery_items FOR EACH ROW EXECUTE FUNCTION public.log_workflow_phase();
DROP TRIGGER IF EXISTS deliverables_phase_activity ON public.deliverables;
CREATE TRIGGER deliverables_phase_activity AFTER UPDATE OF phase ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.log_workflow_phase();

-- Customer: lock the brief and start work immediately
CREATE OR REPLACE FUNCTION public.start_work_now(_order_id uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o record;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id AND customer_id = auth.uid() AND status = 'paid' AND archived_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
  IF o.brief_locked_at IS NOT NULL THEN RETURN 'already_started'; END IF;
  UPDATE public.orders SET brief_locked_at = now() WHERE id = _order_id;
  INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, metadata, customer_visible)
  VALUES (_order_id, 'customer', auth.uid()::text, 'brief.locked', jsonb_build_object('title', 'Brand brief confirmed — work started'), true);
  PERFORM set_config('app.actor_type', 'customer', true);
  PERFORM public.start_due_work(_order_id);
  RETURN 'started';
END $$;
REVOKE EXECUTE ON FUNCTION public.start_work_now(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_work_now(uuid) TO authenticated;

-- Customer: edit the brand brief while it is still open
CREATE OR REPLACE FUNCTION public.update_brand_brief(_order_id uuid, _brand_name text, _objective text, _audience text, _target_market text, _positioning text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o record;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id AND customer_id = auth.uid() AND status = 'paid' AND archived_at IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
  IF public.order_work_open(_order_id) THEN RAISE EXCEPTION 'The brand brief is locked'; END IF;
  IF length(coalesce(_brand_name,'')) > 120 OR length(coalesce(_objective,'')) > 300 OR length(coalesce(_audience,'')) > 300 OR length(coalesce(_target_market,'')) > 120 OR length(coalesce(_positioning,'')) > 1500 THEN RAISE EXCEPTION 'Text too long'; END IF;
  INSERT INTO public.onboarding_sessions(user_id) VALUES (auth.uid()) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.onboarding_sessions SET brand_name = nullif(trim(_brand_name),''), objective = nullif(trim(_objective),''), audience = nullif(trim(_audience),''), target_market = nullif(trim(_target_market),''),
    answers = coalesce(answers,'{}'::jsonb) || jsonb_build_object('positioning', nullif(trim(_positioning),'')), updated_at = now()
  WHERE user_id = auth.uid();
  IF nullif(trim(_brand_name),'') IS NOT NULL AND o.organization_id IS NOT NULL THEN
    UPDATE public.organizations SET name = trim(_brand_name), updated_at = now() WHERE id = o.organization_id;
  END IF;
  INSERT INTO public.activity_events(workspace_id, actor_type, actor_id, event_type, metadata, customer_visible)
  VALUES (_order_id, 'customer', auth.uid()::text, 'brief.updated', jsonb_build_object('title', 'Brand brief updated'), true);
  RETURN 'saved';
END $$;
REVOKE EXECUTE ON FUNCTION public.update_brand_brief(uuid, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_brand_brief(uuid, text, text, text, text, text) TO authenticated;