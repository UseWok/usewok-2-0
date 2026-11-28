ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS automation_paused_until timestamptz;
COMMENT ON COLUMN public.orders.automation_paused_until IS 'Audited timed production hold. Does not alter access dates, prior deliverables or launch history.';
CREATE OR REPLACE FUNCTION public.campaign_production_open(_order_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.orders o WHERE o.id=_order_id AND o.status='paid' AND o.archived_at IS NULL AND o.brief_locked_at IS NOT NULL AND o.automation_prepared_at IS NOT NULL AND NOT o.automation_paused AND (o.automation_paused_until IS NULL OR o.automation_paused_until<=now()) AND NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.id=o.customer_id AND p.deletion_scheduled_for IS NOT NULL));
$$;
REVOKE ALL ON FUNCTION public.campaign_production_open(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.campaign_production_open(uuid) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.order_work_open(_order_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT public.campaign_production_open(_order_id) $$;
CREATE OR REPLACE FUNCTION public.guard_campaign_production() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE changed boolean:=false;
BEGIN
 IF TG_TABLE_NAME='deliverables' THEN
  IF TG_OP='INSERT' THEN changed:=coalesce(trim(NEW.content),'')<>'' OR NEW.status NOT IN('planned','scheduled','cancelled');
  ELSE changed:=(NEW.content IS DISTINCT FROM OLD.content AND coalesce(trim(NEW.content),'')<>'') OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status NOT IN('planned','scheduled','cancelled','failed','rejected'));
  END IF;
 ELSE
  IF TG_OP='INSERT' THEN changed:=NEW.status='in_progress'; ELSE changed:=NEW.status='in_progress' AND NEW.status IS DISTINCT FROM OLD.status; END IF;
 END IF;
 IF changed AND NOT public.campaign_production_open(NEW.order_id) THEN RAISE EXCEPTION 'Production requires launched work and no active pause' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER a_campaign_production_guard BEFORE INSERT OR UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.guard_campaign_production();
CREATE TRIGGER a_campaign_production_guard BEFORE INSERT OR UPDATE ON public.order_delivery_items FOR EACH ROW EXECUTE FUNCTION public.guard_campaign_production();
CREATE OR REPLACE FUNCTION public.guard_campaign_pause() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF (TG_OP='INSERT' AND (NEW.automation_paused OR NEW.automation_paused_until IS NOT NULL)) OR (TG_OP='UPDATE' AND (NEW.automation_paused IS DISTINCT FROM OLD.automation_paused OR NEW.automation_paused_until IS DISTINCT FROM OLD.automation_paused_until)) THEN
  IF auth.role() IS DISTINCT FROM 'service_role' AND NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER orders_guard_campaign_pause BEFORE INSERT OR UPDATE OF automation_paused,automation_paused_until ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_campaign_pause();
CREATE OR REPLACE FUNCTION public.admin_pause_campaign(_order_id uuid,_until timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Active paid workspace not found' USING ERRCODE='22023'; END IF;
 IF _until IS NOT NULL AND (NOT isfinite(_until) OR _until<=now()) THEN RAISE EXCEPTION 'Choose a future resume date' USING ERRCODE='22023'; END IF;
 UPDATE public.orders SET automation_paused=false,automation_paused_until=_until WHERE id=o.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'user',CASE WHEN _until IS NULL THEN 'campaign.resumed' ELSE 'campaign.paused_until' END,'order',o.id::text,jsonb_build_object('automation_paused',o.automation_paused,'automation_paused_until',o.automation_paused_until),jsonb_build_object('automation_paused_until',_until));
 RETURN jsonb_build_object('order_id',o.id,'automation_paused_until',_until);
END $$;
REVOKE ALL ON FUNCTION public.admin_pause_campaign(uuid,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_pause_campaign(uuid,timestamptz) TO authenticated;
CREATE OR REPLACE FUNCTION public.automation_order_eligible(_workspace_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.orders o WHERE o.id=_workspace_id AND o.status='paid' AND o.archived_at IS NULL AND o.customer_id IS NOT NULL AND o.organization_id IS NOT NULL AND o.environment='live' AND NOT o.automation_paused AND (o.automation_paused_until IS NULL OR o.automation_paused_until<=now()) AND ((o.payment_source='stripe' AND o.amount_paid_cents>0 AND (o.stripe_checkout_session_id IS NOT NULL OR o.stripe_invoice_id IS NOT NULL)) OR (o.payment_source='complimentary' AND (o.automation_test OR (o.metadata->>'activation_source'='authorized_complimentary' AND EXISTS(SELECT 1 FROM public.audit_logs a WHERE a.entity_id=o.id::text AND a.action='workspace.complimentary_activated' AND a.actor_id=(o.metadata->>'activated_by')::uuid))))));
$$;
CREATE OR REPLACE FUNCTION public.lock_due_campaigns() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.orders SET brief_locked_at=now() WHERE status='paid' AND archived_at IS NULL AND brief_locked_at IS NULL AND automation_prepared_at IS NOT NULL AND NOT automation_paused AND (automation_paused_until IS NULL OR automation_paused_until<=now()) AND coalesce(brief_deadline_at,coalesce(starts_at,purchased_at,created_at)+interval '48 hours')<=now();
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
CREATE OR REPLACE FUNCTION public.auto_approve_submitted_deliverable() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='needs_review' AND OLD.status IS DISTINCT FROM 'needs_review' AND public.campaign_production_open(NEW.order_id) AND EXISTS(SELECT 1 FROM public.orders o WHERE o.id=NEW.order_id AND o.auto_approve_content AND o.review_mode_chosen_at IS NOT NULL) THEN
  NEW.status:='approved'; NEW.needs_review:=false; NEW.approved_version:=NEW.version;
  IF OLD.approved_version IS DISTINCT FROM NEW.version THEN INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name) VALUES(NEW.id,NEW.order_id,NEW.customer_id,'approve','Automatic mode explicitly selected for this order',NEW.customer_id,'Auto-approval'); END IF;
 END IF;
 RETURN NEW;
END $$;