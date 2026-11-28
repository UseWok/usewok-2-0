CREATE OR REPLACE FUNCTION public.guard_work_launch()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE source text; deadline timestamptz;
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.brief_locked_at IS NOT NULL OR NEW.work_launch_source IS NOT NULL THEN RAISE EXCEPTION 'Create workspace before explicitly authorizing work' USING ERRCODE='42501'; END IF;
  RETURN NEW;
 END IF;
 IF OLD.brief_locked_at IS NOT NULL THEN
  IF NEW.brief_locked_at IS NULL AND NEW.work_launch_source IS NULL
     AND current_setting('usewok.admin_work_reset',true)='on'
     AND coalesce(public.has_role(auth.uid(),'admin'),false) THEN
    RETURN NEW;
  END IF;
  IF NEW.brief_locked_at IS DISTINCT FROM OLD.brief_locked_at OR NEW.work_launch_source IS DISTINCT FROM OLD.work_launch_source THEN RAISE EXCEPTION 'Launch history cannot be rewritten' USING ERRCODE='42501'; END IF;
  RETURN NEW;
 END IF;
 IF NEW.brief_locked_at IS NOT NULL THEN
  source:=current_setting('usewok.work_launch_source',true);
  deadline:=coalesce(NEW.brief_deadline_at,coalesce(NEW.purchased_at,NEW.created_at)+interval '48 hours');
  IF NEW.status<>'paid' OR NEW.archived_at IS NOT NULL OR NEW.automation_prepared_at IS NULL OR NEW.automation_paused OR NEW.automation_paused_until>now() THEN RAISE EXCEPTION 'Active prepared campaign without a pause required' USING ERRCODE='42501'; END IF;
  IF source='customer_confirmed' AND auth.uid()=NEW.customer_id THEN NEW.work_launch_source:=source;
  ELSIF auth.role()='service_role' AND NEW.subscription_cycle AND EXISTS(SELECT 1 FROM public.orders p WHERE p.id=NEW.parent_order_id AND p.customer_id=NEW.customer_id AND p.brief_locked_at IS NOT NULL AND p.archived_at IS NULL) THEN NEW.work_launch_source:='inherited_cycle';
  ELSIF auth.role()='service_role' AND NEW.automation_test THEN NEW.work_launch_source:='internal_test';
  ELSIF auth.role()='service_role' AND deadline<=now() THEN NEW.work_launch_source:='automatic_deadline';
  ELSE RAISE EXCEPTION 'Explicit Start work confirmation required before the saved deadline' USING ERRCODE='42501'; END IF;
  NEW.brief_locked_at:=now();
 ELSIF NEW.work_launch_source IS DISTINCT FROM OLD.work_launch_source THEN RAISE EXCEPTION 'Launch source is server-owned' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $function$;

-- Admin: clear one produced content back to an empty planned slot.
CREATE OR REPLACE FUNCTION public.admin_clear_deliverable(_deliverable_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE d public.deliverables;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO d FROM public.deliverables WHERE id=_deliverable_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Content not found' USING ERRCODE='22023'; END IF;
 DELETE FROM public.deliverable_reviews WHERE deliverable_id=d.id;
 DELETE FROM public.deliverable_feedback WHERE deliverable_id=d.id;
 UPDATE public.deliverables SET status='planned', content=NULL, public_url=NULL, review_url=NULL, image_url=NULL,
  customer_feedback=NULL, published_at=NULL, processing_started_at=NULL, started_at=NULL, ready_at=NULL, approved_at=NULL,
  approved_version=NULL, version=1, needs_review=false, phase=NULL, phase_changed_at=NULL, workflow_started_at=NULL,
  publication_source=NULL, agent=NULL, notes=NULL, destinations=NULL, updated_at=now()
 WHERE id=d.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data)
 VALUES(auth.uid(),'user','deliverable.admin_cleared','deliverable',d.id::text,
  jsonb_build_object('status',d.status,'title',d.title,'order_id',d.order_id,'had_content',coalesce(trim(d.content),'')<>''),
  jsonb_build_object('status','planned'));
 RETURN jsonb_build_object('id',d.id,'status','planned');
END $function$;

-- Admin: put a launched workspace back before Start work, clearing produced content.
CREATE OR REPLACE FUNCTION public.admin_reset_work(_order_id uuid, _deadline timestamptz)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o public.orders; cleared int:=0; items int:=0; r record;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 IF _deadline IS NULL OR NOT isfinite(_deadline) OR _deadline<=now() THEN RAISE EXCEPTION 'Choose a future start date' USING ERRCODE='22023'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found' USING ERRCODE='22023'; END IF;
 IF o.brief_locked_at IS NOT NULL THEN
  PERFORM set_config('usewok.admin_work_reset','on',true);
  UPDATE public.orders SET brief_locked_at=NULL, work_launch_source=NULL WHERE id=o.id;
  PERFORM set_config('usewok.admin_work_reset','off',true);
 END IF;
 UPDATE public.orders SET brief_deadline_at=_deadline WHERE id=o.id;
 FOR r IN SELECT id FROM public.deliverables WHERE order_id=o.id AND (coalesce(trim(content),'')<>'' OR status NOT IN ('planned','scheduled','cancelled')) LOOP
  PERFORM public.admin_clear_deliverable(r.id); cleared:=cleared+1;
 END LOOP;
 UPDATE public.order_delivery_items SET status='scheduled', processing_started_at=NULL, workflow_started_at=NULL, phase=NULL, phase_changed_at=NULL, updated_at=now()
  WHERE order_id=o.id AND status IN ('ready','in_progress','blocked');
 GET DIAGNOSTICS items=ROW_COUNT;
 DELETE FROM public.campaign_automation_jobs WHERE workspace_id=o.id AND status IN ('pending','failed','configuration_required');
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data)
 VALUES(auth.uid(),'user','campaign.work_reset','order',o.id::text,
  jsonb_build_object('brief_locked_at',o.brief_locked_at,'work_launch_source',o.work_launch_source,'brief_deadline_at',o.brief_deadline_at),
  jsonb_build_object('brief_deadline_at',_deadline,'cleared_contents',cleared,'reset_items',items));
 RETURN jsonb_build_object('order_id',o.id,'brief_deadline_at',_deadline,'cleared_contents',cleared,'reset_items',items);
END $function$;

-- Admin may set any future start date (earlier or later) before work starts.
CREATE OR REPLACE FUNCTION public.admin_postpone_campaign(_order_id uuid, _deadline timestamp with time zone)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o public.orders; previous_deadline timestamptz;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Active paid workspace not found' USING ERRCODE='22023'; END IF;
 IF o.brief_locked_at IS NOT NULL THEN RAISE EXCEPTION 'Work has already started' USING ERRCODE='22023'; END IF;
 previous_deadline:=coalesce(o.brief_deadline_at,coalesce(o.purchased_at,o.created_at)+interval '48 hours');
 IF _deadline IS NULL OR NOT isfinite(_deadline) OR _deadline<=now() THEN RAISE EXCEPTION 'Choose a future date' USING ERRCODE='22023'; END IF;
 UPDATE public.orders SET brief_deadline_at=_deadline WHERE id=o.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'user','campaign.start_postponed','order',o.id::text,jsonb_build_object('brief_deadline_at',previous_deadline),jsonb_build_object('brief_deadline_at',_deadline));
 RETURN jsonb_build_object('order_id',o.id,'brief_deadline_at',_deadline);
END $function$;

REVOKE ALL ON FUNCTION public.admin_clear_deliverable(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_reset_work(uuid, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_clear_deliverable(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_reset_work(uuid, timestamptz) TO authenticated;