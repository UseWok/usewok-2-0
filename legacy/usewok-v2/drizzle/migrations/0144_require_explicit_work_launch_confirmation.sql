ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS work_launch_source text;
COMMENT ON COLUMN public.orders.work_launch_source IS 'Server-owned launch provenance: customer_confirmed, automatic_deadline, inherited_cycle or internal_test; null for legacy history.';
CREATE OR REPLACE FUNCTION public.guard_work_launch() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE source text; deadline timestamptz;
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.brief_locked_at IS NOT NULL OR NEW.work_launch_source IS NOT NULL THEN RAISE EXCEPTION 'Create workspace before explicitly authorizing work' USING ERRCODE='42501'; END IF;
  RETURN NEW;
 END IF;
 IF OLD.brief_locked_at IS NOT NULL THEN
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
END $$;
CREATE TRIGGER orders_guard_explicit_work_launch BEFORE INSERT OR UPDATE OF brief_locked_at,work_launch_source ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_work_launch();
CREATE OR REPLACE FUNCTION public.start_work_now(_order_id uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN RAISE EXCEPTION 'Explicit confirmation required. Use Start work and confirm.' USING ERRCODE='42501'; END $$;
CREATE OR REPLACE FUNCTION public.start_work_now(_order_id uuid,_confirmed boolean) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders;
BEGIN
 IF _confirmed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Explicit confirmation required' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found' USING ERRCODE='42501'; END IF;
 IF o.brief_locked_at IS NOT NULL THEN RETURN 'already_started'; END IF;
 IF o.automation_prepared_at IS NULL OR o.automation_paused OR o.automation_paused_until>now() THEN RAISE EXCEPTION 'Production is paused or not ready' USING ERRCODE='42501'; END IF;
 PERFORM set_config('usewok.work_launch_source','customer_confirmed',true);
 UPDATE public.orders SET brief_locked_at=now() WHERE id=o.id;
 PERFORM set_config('usewok.work_launch_source','',true);
 INSERT INTO public.activity_events(workspace_id,actor_type,actor_id,event_type,metadata,customer_visible) VALUES(o.id,'customer',auth.uid()::text,'brief.locked',jsonb_build_object('title','Start work explicitly confirmed','launch_source','customer_confirmed'),true);
 RETURN 'started';
END $$;
REVOKE ALL ON FUNCTION public.start_work_now(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.start_work_now(uuid,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.lock_due_campaigns() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.orders SET brief_locked_at=now() WHERE status='paid' AND archived_at IS NULL AND brief_locked_at IS NULL AND automation_prepared_at IS NOT NULL AND NOT automation_paused AND (automation_paused_until IS NULL OR automation_paused_until<=now()) AND coalesce(brief_deadline_at,coalesce(purchased_at,created_at)+interval '48 hours')<=now();
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
CREATE OR REPLACE FUNCTION public.admin_postpone_campaign(_order_id uuid,_deadline timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; previous_deadline timestamptz;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Active paid workspace not found' USING ERRCODE='22023'; END IF;
 IF o.brief_locked_at IS NOT NULL THEN RAISE EXCEPTION 'Work has already started' USING ERRCODE='22023'; END IF;
 previous_deadline:=coalesce(o.brief_deadline_at,coalesce(o.purchased_at,o.created_at)+interval '48 hours');
 IF _deadline IS NULL OR NOT isfinite(_deadline) OR _deadline<=now() OR _deadline<=previous_deadline THEN RAISE EXCEPTION 'Choose a future date later than the current start' USING ERRCODE='22023'; END IF;
 UPDATE public.orders SET brief_deadline_at=_deadline WHERE id=o.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'admin','campaign.start_postponed','order',o.id::text,jsonb_build_object('brief_deadline_at',previous_deadline),jsonb_build_object('brief_deadline_at',_deadline));
 RETURN jsonb_build_object('order_id',o.id,'brief_deadline_at',_deadline);
END $$;
CREATE OR REPLACE FUNCTION public.save_brand_brief(_order_id uuid,_data jsonb) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; clean jsonb;
BEGIN
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Workspace not found'; END IF;
 IF o.brief_locked_at IS NOT NULL OR coalesce(o.brief_deadline_at,coalesce(o.purchased_at,o.created_at)+interval '48 hours')<=now() THEN RAISE EXCEPTION 'The brand brief is locked'; END IF;
 IF jsonb_typeof(_data)<>'object' OR length(_data::text)>20000 THEN RAISE EXCEPTION 'Invalid brief'; END IF;
 IF _data ? 'campaign' AND jsonb_typeof(_data->'campaign')<>'object' THEN RAISE EXCEPTION 'Invalid campaign'; END IF;
 IF _data ? 'campaign_title' AND jsonb_typeof(_data->'campaign_title') NOT IN('string','null') THEN RAISE EXCEPTION 'Invalid title'; END IF;
 SELECT coalesce(jsonb_object_agg(key,CASE WHEN key='campaign_title' AND jsonb_typeof(value)='string' THEN to_jsonb(left(value #>> '{}',60)) ELSE value END),'{}'::jsonb) INTO clean FROM jsonb_each(_data) WHERE key IN('product','product_tags','audience','audience_tags','positioning','facts','messaging','avoid','competitors','competitor_notes','links','campaign','company_name','website','campaign_title','verified_claims');
 INSERT INTO public.brand_briefs(order_id,data,updated_at) VALUES(o.id,clean,now()) ON CONFLICT(order_id) DO UPDATE SET data=public.brand_briefs.data||EXCLUDED.data,updated_at=now();
 INSERT INTO public.activity_events(workspace_id,actor_type,actor_id,event_type,metadata,customer_visible) VALUES(o.id,'customer',auth.uid()::text,'brief.updated',jsonb_build_object('title','Brand brief updated'),true);
 RETURN 'saved';
END $$;