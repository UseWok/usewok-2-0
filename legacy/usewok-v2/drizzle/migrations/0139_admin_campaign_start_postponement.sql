ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS brief_deadline_at timestamptz;
COMMENT ON COLUMN public.orders.brief_deadline_at IS 'Admin-postponed automatic campaign launch deadline; null preserves the original 48-hour window. Never changes purchase/access dates or already-started production.';

CREATE OR REPLACE FUNCTION public.guard_campaign_deadline() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF (TG_OP='INSERT' AND NEW.brief_deadline_at IS NOT NULL) OR (TG_OP='UPDATE' AND NEW.brief_deadline_at IS DISTINCT FROM OLD.brief_deadline_at) THEN
  IF auth.role() IS DISTINCT FROM 'service_role' AND NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
  IF TG_OP='UPDATE' AND OLD.brief_locked_at IS NOT NULL THEN RAISE EXCEPTION 'Work has already started' USING ERRCODE='22023'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER orders_guard_campaign_deadline BEFORE INSERT OR UPDATE OF brief_deadline_at ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_campaign_deadline();

CREATE OR REPLACE FUNCTION public.admin_postpone_campaign(_order_id uuid,_deadline timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders%ROWTYPE; previous_deadline timestamptz;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'),false) THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Active paid workspace not found' USING ERRCODE='22023'; END IF;
 IF o.brief_locked_at IS NOT NULL THEN RAISE EXCEPTION 'Work has already started' USING ERRCODE='22023'; END IF;
 previous_deadline:=coalesce(o.brief_deadline_at,coalesce(o.starts_at,o.purchased_at,o.created_at)+interval '48 hours');
 IF _deadline IS NULL OR NOT isfinite(_deadline) OR _deadline<=now() OR _deadline<=previous_deadline THEN RAISE EXCEPTION 'Choose a future date later than the current start' USING ERRCODE='22023'; END IF;
 UPDATE public.orders SET brief_deadline_at=_deadline WHERE id=o.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data)
 VALUES(auth.uid(),'admin','campaign.start_postponed','order',o.id::text,jsonb_build_object('brief_deadline_at',previous_deadline),jsonb_build_object('brief_deadline_at',_deadline));
 RETURN jsonb_build_object('order_id',o.id,'brief_deadline_at',_deadline);
END $$;
REVOKE ALL ON FUNCTION public.admin_postpone_campaign(uuid,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_postpone_campaign(uuid,timestamptz) TO authenticated;

CREATE OR REPLACE FUNCTION public.order_work_open(_order_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.orders o WHERE o.id=_order_id AND (o.brief_locked_at IS NOT NULL OR coalesce(o.brief_deadline_at,coalesce(o.starts_at,o.purchased_at,o.created_at)+interval '48 hours')<=now()))
$$;
CREATE OR REPLACE FUNCTION public.lock_due_campaigns() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.orders SET brief_locked_at=now() WHERE status='paid' AND archived_at IS NULL AND brief_locked_at IS NULL AND automation_prepared_at IS NOT NULL AND coalesce(brief_deadline_at,coalesce(starts_at,purchased_at,created_at)+interval '48 hours')<=now();
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;