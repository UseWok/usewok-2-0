ALTER TABLE public.order_delivery_items ADD COLUMN IF NOT EXISTS workflow_started_at timestamptz, ADD COLUMN IF NOT EXISTS display_stage text;
ALTER TABLE public.deliverables ADD COLUMN IF NOT EXISTS workflow_started_at timestamptz, ADD COLUMN IF NOT EXISTS display_stage text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS deletion_scheduled_for timestamptz;
COMMENT ON COLUMN public.order_delivery_items.phase IS 'Internal stage key; mirrored to display_stage';
COMMENT ON COLUMN public.deliverables.phase IS 'Internal stage key; mirrored to display_stage';

CREATE OR REPLACE FUNCTION public.workflow_kind(_category text, _type text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE WHEN _category = 'authority' OR _type = 'backlink' THEN 'authority'
              WHEN _type = 'directory' THEN 'placement'
              WHEN _type IN ('youtube_video','youtube_short') THEN 'video'
              WHEN _category = 'social' THEN 'social' ELSE 'article' END $$;

CREATE OR REPLACE FUNCTION public.workflow_first(_kind text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE _kind WHEN 'placement' THEN 'checking_listing' WHEN 'authority' THEN 'researching_opportunity'
    WHEN 'social' THEN 'researching_angle' WHEN 'video' THEN 'product_research' ELSE 'researching_topic' END $$;

CREATE OR REPLACE FUNCTION public.workflow_next(_kind text, _phase text) RETURNS text LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT CASE _kind
    WHEN 'placement' THEN CASE _phase WHEN 'checking_listing' THEN 'preparing_company_info' WHEN 'preparing_company_info' THEN 'preparing_submission' WHEN 'preparing_submission' THEN 'submitting' WHEN 'submitting' THEN 'submitted' END
    WHEN 'authority' THEN CASE _phase WHEN 'researching_opportunity' THEN 'qualification' WHEN 'qualification' THEN 'preparing_placement' WHEN 'preparing_placement' THEN 'submitted' END
    WHEN 'article' THEN CASE _phase WHEN 'researching_topic' THEN 'selecting_angle' WHEN 'selecting_angle' THEN 'drafting' WHEN 'drafting' THEN 'optimizing' WHEN 'optimizing' THEN 'preparing_visuals' WHEN 'preparing_visuals' THEN 'quality_check' WHEN 'quality_check' THEN 'prepared' END
    WHEN 'social' THEN CASE _phase WHEN 'researching_angle' THEN 'drafting' WHEN 'drafting' THEN 'preparing_visual' WHEN 'preparing_visual' THEN 'formatting' WHEN 'formatting' THEN 'quality_check' WHEN 'quality_check' THEN 'prepared' END
    WHEN 'video' THEN CASE _phase WHEN 'product_research' THEN 'script_preparation' WHEN 'script_preparation' THEN 'production_preparation' WHEN 'production_preparation' THEN 'recording' WHEN 'recording' THEN 'editing' WHEN 'editing' THEN 'visual_packaging' WHEN 'visual_packaging' THEN 'quality_check' WHEN 'quality_check' THEN 'prepared' END
  END $$;

-- 3-5 minutes per step, varied per item; whole workflow ~25-30 min
CREATE OR REPLACE FUNCTION public.workflow_step_minutes(_id uuid, _phase text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT 3 + (abs(hashtext(_id::text || coalesce(_phase,''))) % 3) $$;

CREATE OR REPLACE FUNCTION public.mirror_display_stage() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  NEW.display_stage := NEW.phase;
  IF NEW.phase IS NOT NULL AND NEW.workflow_started_at IS NULL AND NEW.status NOT IN ('scheduled','ready','planned') THEN NEW.workflow_started_at := coalesce(NEW.processing_started_at, now()); END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_mirror_stage ON public.order_delivery_items;
CREATE TRIGGER trg_mirror_stage BEFORE INSERT OR UPDATE ON public.order_delivery_items FOR EACH ROW EXECUTE FUNCTION public.mirror_display_stage();
DROP TRIGGER IF EXISTS trg_mirror_stage ON public.deliverables;
CREATE TRIGGER trg_mirror_stage BEFORE INSERT OR UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.mirror_display_stage();

-- Activity: only key workflow moments
CREATE OR REPLACE FUNCTION public.log_workflow_phase() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE t text;
BEGIN
  IF coalesce(current_setting('app.backfill', true), '') = 'on' THEN RETURN NEW; END IF;
  IF NEW.phase IS DISTINCT FROM OLD.phase AND NEW.phase IS NOT NULL THEN
    t := CASE NEW.phase
      WHEN 'researching_topic' THEN 'Research started' WHEN 'product_research' THEN 'Research started'
      WHEN 'researching_angle' THEN 'Research started' WHEN 'researching_opportunity' THEN 'Research started'
      WHEN 'checking_listing' THEN 'Listing check started'
      WHEN 'drafting' THEN 'Draft preparation started' WHEN 'script_preparation' THEN 'Script preparation started'
      WHEN 'preparing_visuals' THEN 'Visual preparation started' WHEN 'preparing_visual' THEN 'Visual preparation started'
      WHEN 'submitting' THEN 'Submission preparation completed' WHEN 'preparing_placement' THEN 'Placement preparation started'
      WHEN 'prepared' THEN 'Prepared' WHEN 'submitted' THEN 'Submitted' END;
    IF t IS NULL THEN RETURN NEW; END IF;
    IF TG_TABLE_NAME = 'order_delivery_items' THEN
      INSERT INTO public.activity_events(workspace_id, actor_type, event_type, metadata, customer_visible)
      VALUES (NEW.order_id, 'system', 'work.phase', jsonb_build_object('title', NEW.title, 'phase', NEW.phase, 'text', t), NEW.customer_visible);
    ELSE
      INSERT INTO public.activity_events(workspace_id, deliverable_id, actor_type, event_type, metadata, customer_visible)
      VALUES (NEW.workspace_id, NEW.id, 'system', 'work.phase', jsonb_build_object('title', NEW.title, 'phase', NEW.phase, 'text', t), NEW.customer_visible);
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.start_due_work(_order_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c int; c2 int;
BEGIN
  UPDATE public.order_delivery_items i SET status = 'in_progress', processing_started_at = now(), workflow_started_at = now(),
    phase = public.workflow_first(CASE WHEN i.resource_snapshot->>'type' = 'backlink' THEN 'authority' ELSE 'placement' END), phase_changed_at = now()
  WHERE i.status IN ('scheduled','ready') AND i.scheduled_for <= now() AND (_order_id IS NULL OR i.order_id = _order_id) AND public.order_work_open(i.order_id);
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.deliverables d SET status = 'preparing', processing_started_at = coalesce(d.processing_started_at, now()), workflow_started_at = now(),
    phase = public.workflow_first(public.workflow_kind(d.category, d.type)), phase_changed_at = now()
  WHERE d.status = 'planned' AND d.planned_at IS NOT NULL AND d.planned_at <= now() AND (_order_id IS NULL OR d.workspace_id = _order_id) AND public.order_work_open(d.workspace_id);
  GET DIAGNOSTICS c2 = ROW_COUNT;
  RETURN c + c2;
END $$;

-- Proportional spread of every unfinished, unlocked item over the order's 10-day window
CREATE OR REPLACE FUNCTION public.schedule_items(_order_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o record; s timestamptz; days int; n int;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RETURN 0; END IF;
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  s := coalesce(o.starts_at, o.purchased_at, o.created_at);
  days := greatest(1, least(60, coalesce(extract(day from (o.ends_at - s))::int, 10)));
  WITH pool AS (
    SELECT 'i' AS src, id, scheduled_for AS at, sort_order AS so FROM public.order_delivery_items
      WHERE order_id = _order_id AND status IN ('scheduled','ready') AND NOT schedule_locked
    UNION ALL
    SELECT 'd', id, coalesce(planned_at, created_at), 0 FROM public.deliverables WHERE workspace_id = _order_id AND status = 'planned'
  ), ranked AS (
    SELECT src, id, row_number() OVER (ORDER BY at, so, id) AS k, count(*) OVER () AS total FROM pool
  ), times AS (
    SELECT src, id, greatest(now(), s + make_interval(mins => (((k - 0.5) / total) * days * 1440)::int)) AS t FROM ranked
  ), u1 AS (UPDATE public.order_delivery_items x SET scheduled_for = t.t FROM times t WHERE t.src = 'i' AND x.id = t.id RETURNING 1),
     u2 AS (UPDATE public.deliverables x SET planned_at = t.t FROM times t WHERE t.src = 'd' AND x.id = t.id RETURNING 1)
  SELECT (SELECT count(*) FROM u1) + (SELECT count(*) FROM u2) INTO n;
  RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.schedule_items(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.schedule_items(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.notify_staff(_type text, _title text, _body text, _ws uuid, _url text) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public' AS $$
  INSERT INTO public.notifications(user_id, workspace_id, type, title, body, target_url)
  SELECT DISTINCT user_id, _ws, _type, _title, _body, coalesce(_url, '/admin') FROM public.user_roles WHERE role IN ('admin','owner') $$;
REVOKE ALL ON FUNCTION public.notify_staff(text,text,text,uuid,text) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.promote_ready_items() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c int; c2 int; c3 int; r record;
BEGIN
  IF auth.uid() IS NOT NULL THEN RAISE EXCEPTION 'Server-only operation'; END IF;
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  c := public.start_due_work(NULL);
  -- one staff summary per workspace per day when planned production windows open
  FOR r IN SELECT o.id, coalesce(g.name, o.customer_email, 'Customer') AS who, count(*) AS n FROM public.orders o
      LEFT JOIN public.organizations g ON g.id = o.organization_id
      JOIN (SELECT order_id AS ws FROM public.order_delivery_items WHERE workflow_started_at >= now() - interval '6 minutes'
            UNION ALL SELECT workspace_id FROM public.deliverables WHERE workflow_started_at >= now() - interval '6 minutes') w ON w.ws = o.id
      WHERE NOT EXISTS (SELECT 1 FROM public.notifications n WHERE n.workspace_id = o.id AND n.type = 'admin_work_due' AND n.created_at >= date_trunc('day', now()))
      GROUP BY o.id, g.name, o.customer_email LOOP
    PERFORM public.notify_staff('admin_work_due', 'Production window opened', r.who || ': ' || r.n || ' item(s) reached their planned time today.', r.id, '/admin');
  END LOOP;
  UPDATE public.order_delivery_items i SET
    phase = public.workflow_next(k.kind, i.phase), phase_changed_at = now(),
    status = CASE WHEN public.workflow_next(k.kind, i.phase) = 'submitted' THEN 'submitted' ELSE i.status END
  FROM (SELECT id, CASE WHEN resource_snapshot->>'type' = 'backlink' THEN 'authority' ELSE 'placement' END AS kind FROM public.order_delivery_items WHERE status = 'in_progress') k
  WHERE i.id = k.id AND public.workflow_next(k.kind, i.phase) IS NOT NULL
    AND coalesce(i.phase_changed_at, i.processing_started_at, i.updated_at) <= now() - make_interval(mins => public.workflow_step_minutes(i.id, i.phase));
  GET DIAGNOSTICS c2 = ROW_COUNT;
  UPDATE public.deliverables d SET
    phase = n.next_phase, phase_changed_at = now(),
    status = CASE WHEN n.next_phase = 'prepared' THEN 'needs_review' WHEN n.next_phase = 'submitted' THEN 'submitted' ELSE 'drafting' END,
    needs_review = CASE WHEN n.next_phase = 'prepared' THEN true ELSE d.needs_review END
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

-- Staff notifications on real events
CREATE OR REPLACE FUNCTION public.staff_event_notify() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF TG_TABLE_NAME = 'brand_briefs' THEN
    PERFORM public.notify_staff('admin_brief_updated', 'Brand brief updated', 'A customer edited their brand brief.', NEW.order_id, '/admin');
  ELSIF TG_TABLE_NAME = 'orders' THEN
    IF OLD.brief_locked_at IS NULL AND NEW.brief_locked_at IS NOT NULL THEN
      PERFORM public.notify_staff('admin_brief_confirmed', 'Brief confirmed — work started', coalesce(NEW.customer_email,'Customer') || ' confirmed the brief at ' || to_char(NEW.brief_locked_at AT TIME ZONE 'UTC', 'Mon DD HH24:MI') || ' UTC.', NEW.id, '/admin');
    END IF;
  ELSIF TG_TABLE_NAME = 'order_delivery_items' THEN
    IF coalesce(NEW.proof_url,'') <> '' AND NEW.proof_url IS DISTINCT FROM OLD.proof_url THEN
      PERFORM public.notify_staff('admin_live_url', 'Live URL added', NEW.title || ': ' || NEW.proof_url, NEW.order_id, '/admin');
    END IF;
    IF NEW.status = 'blocked' AND OLD.status IS DISTINCT FROM 'blocked' THEN
      PERFORM public.notify_staff('admin_workflow_failed', 'Workflow blocked', NEW.title || ': ' || coalesce(NEW.blocked_reason,''), NEW.order_id, '/admin');
    END IF;
  ELSE
    IF coalesce(NEW.public_url,'') <> '' AND NEW.public_url IS DISTINCT FROM OLD.public_url THEN
      PERFORM public.notify_staff('admin_live_url', 'Live URL added', NEW.title || ': ' || NEW.public_url, NEW.workspace_id, '/admin');
    END IF;
    IF NEW.status = 'failed' AND OLD.status IS DISTINCT FROM 'failed' THEN
      PERFORM public.notify_staff('admin_workflow_failed', 'Workflow failed', NEW.title, NEW.workspace_id, '/admin');
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_staff_notify ON public.brand_briefs;
CREATE TRIGGER trg_staff_notify AFTER INSERT OR UPDATE ON public.brand_briefs FOR EACH ROW EXECUTE FUNCTION public.staff_event_notify();
DROP TRIGGER IF EXISTS trg_staff_notify ON public.orders;
CREATE TRIGGER trg_staff_notify AFTER UPDATE OF brief_locked_at ON public.orders FOR EACH ROW EXECUTE FUNCTION public.staff_event_notify();
DROP TRIGGER IF EXISTS trg_staff_notify ON public.order_delivery_items;
CREATE TRIGGER trg_staff_notify AFTER UPDATE ON public.order_delivery_items FOR EACH ROW EXECUTE FUNCTION public.staff_event_notify();
DROP TRIGGER IF EXISTS trg_staff_notify ON public.deliverables;
CREATE TRIGGER trg_staff_notify AFTER UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.staff_event_notify();

-- Account deletion with 7-day grace
CREATE OR REPLACE FUNCTION public.request_account_deletion() RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE t timestamptz := now() + interval '7 days';
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  UPDATE public.profiles SET deletion_scheduled_for = t WHERE id = auth.uid();
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id) VALUES (auth.uid(), 'customer', 'account_deletion_requested', 'profile', auth.uid()::text);
  RETURN t;
END $$;
CREATE OR REPLACE FUNCTION public.cancel_account_deletion() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  UPDATE public.profiles SET deletion_scheduled_for = NULL WHERE id = auth.uid();
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id) VALUES (auth.uid(), 'customer', 'account_deletion_cancelled', 'profile', auth.uid()::text);
END $$;
REVOKE ALL ON FUNCTION public.request_account_deletion() FROM public, anon;
REVOKE ALL ON FUNCTION public.cancel_account_deletion() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.request_account_deletion() TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_account_deletion() TO authenticated;

-- Pause work while deletion is pending
CREATE OR REPLACE FUNCTION public.order_work_open_v2(_order_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.order_work_open(_order_id) AND NOT EXISTS (SELECT 1 FROM public.orders o JOIN public.profiles p ON p.id = o.customer_id WHERE o.id = _order_id AND p.deletion_scheduled_for IS NOT NULL) $$;

-- Backfill existing stage keys to the new maps (no activity spam)
SELECT set_config('app.backfill', 'on', true);
UPDATE public.order_delivery_items SET phase = CASE phase WHEN 'researching_targets' THEN 'checking_listing' WHEN 'preparing' THEN 'preparing_submission' ELSE phase END WHERE phase IN ('researching_targets','preparing');
UPDATE public.deliverables d SET phase = CASE
    WHEN public.workflow_kind(category, type) = 'video' THEN CASE phase WHEN 'researching' THEN 'product_research' WHEN 'scripting' THEN 'script_preparation' WHEN 'producing' THEN 'recording' WHEN 'ready_for_review' THEN 'prepared' ELSE phase END
    WHEN public.workflow_kind(category, type) = 'social' THEN CASE phase WHEN 'creating_image' THEN 'preparing_visual' WHEN 'ready_for_review' THEN 'prepared' ELSE phase END
    WHEN public.workflow_kind(category, type) = 'authority' THEN CASE phase WHEN 'researching' THEN 'researching_opportunity' WHEN 'researching_targets' THEN 'researching_opportunity' WHEN 'preparing_submission' THEN 'preparing_placement' ELSE phase END
    WHEN public.workflow_kind(category, type) = 'placement' THEN CASE phase WHEN 'researching_targets' THEN 'checking_listing' ELSE phase END
    ELSE CASE phase WHEN 'researching' THEN 'researching_topic' WHEN 'writing' THEN 'drafting' WHEN 'creating_image' THEN 'preparing_visuals' WHEN 'ready_for_review' THEN 'prepared' ELSE phase END END
  WHERE phase IS NOT NULL;
UPDATE public.order_delivery_items SET display_stage = phase, workflow_started_at = coalesce(workflow_started_at, processing_started_at);
UPDATE public.deliverables SET display_stage = phase, workflow_started_at = coalesce(workflow_started_at, processing_started_at);