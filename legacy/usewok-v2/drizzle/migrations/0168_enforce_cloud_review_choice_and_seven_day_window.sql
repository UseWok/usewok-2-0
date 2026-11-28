ALTER TABLE public.orders ALTER COLUMN auto_approve_content SET DEFAULT false;
ALTER TABLE public.deliverables ADD COLUMN review_requested_at timestamptz;
COMMENT ON COLUMN public.deliverables.review_requested_at IS 'Start of the current-version client review window; workflow phases never shorten the seven-day deadline.';
UPDATE public.deliverables SET review_requested_at=coalesce(updated_at,now()) WHERE status='needs_review';

CREATE OR REPLACE FUNCTION public.guard_order_review_mode() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' AND (NEW.auto_approve_content IS DISTINCT FROM OLD.auto_approve_content OR NEW.review_mode_chosen_at IS DISTINCT FROM OLD.review_mode_chosen_at) THEN
  IF NOT (auth.role()='service_role' OR coalesce(public.has_role(auth.uid(),'admin'),false)) THEN
   IF auth.uid() IS DISTINCT FROM OLD.customer_id THEN RAISE EXCEPTION 'Only the workspace owner can choose content approval' USING ERRCODE='42501'; END IF;
   IF OLD.brief_locked_at IS NOT NULL AND OLD.review_mode_chosen_at IS NOT NULL AND OLD.auto_approve_content AND NOT NEW.auto_approve_content THEN RAISE EXCEPTION 'Work has started. Automatic approval cannot switch back to review.' USING ERRCODE='22023'; END IF;
  END IF;
  IF NEW.review_mode_chosen_at IS NULL AND OLD.review_mode_chosen_at IS NOT NULL THEN RAISE EXCEPTION 'The saved approval choice cannot be cleared' USING ERRCODE='22023'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER orders_guard_review_mode BEFORE UPDATE OF auto_approve_content,review_mode_chosen_at ON public.orders FOR EACH ROW EXECUTE FUNCTION public.guard_order_review_mode();

CREATE OR REPLACE FUNCTION public.set_auto_approve_content(_order_id uuid,_enabled boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; d public.deliverables;
BEGIN
 IF _enabled IS NULL THEN RAISE EXCEPTION 'Choose automatic or review' USING ERRCODE='22023'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_order_id AND customer_id=auth.uid() AND status='paid' AND archived_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Owned paid workspace not found' USING ERRCODE='42501'; END IF;
 IF o.brief_locked_at IS NOT NULL AND o.review_mode_chosen_at IS NOT NULL AND o.auto_approve_content AND NOT _enabled THEN RAISE EXCEPTION 'Work has started. Automatic approval cannot switch back to review.' USING ERRCODE='22023'; END IF;
 UPDATE public.orders SET auto_approve_content=_enabled,review_mode_chosen_at=coalesce(review_mode_chosen_at,now()) WHERE id=o.id;
 IF _enabled AND public.campaign_production_open(o.id) THEN
  FOR d IN SELECT * FROM public.deliverables WHERE order_id=o.id AND customer_id=o.customer_id AND customer_visible AND status='needs_review' FOR UPDATE LOOP
   INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name) VALUES(d.id,d.order_id,d.customer_id,'approve','Automatic mode explicitly selected for this order',d.customer_id,'Auto-approval');
   UPDATE public.deliverables SET status='approved',needs_review=false,approved_version=version WHERE id=d.id;
  END LOOP;
 END IF;
 RETURN _enabled;
END $$;
CREATE OR REPLACE FUNCTION public.choose_review_mode(_order_id uuid,_auto boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN RETURN public.set_auto_approve_content(_order_id,_auto); END $$;
REVOKE ALL ON FUNCTION public.set_auto_approve_content(uuid,boolean),public.choose_review_mode(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_auto_approve_content(uuid,boolean),public.choose_review_mode(uuid,boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.set_deliverable_review_clock() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.status='needs_review' THEN
  IF TG_OP='INSERT' THEN NEW.review_requested_at:=now();
  ELSIF OLD.status IS DISTINCT FROM 'needs_review' OR NEW.version IS DISTINCT FROM OLD.version OR NEW.content IS DISTINCT FROM OLD.content THEN NEW.review_requested_at:=now();
  ELSE NEW.review_requested_at:=coalesce(OLD.review_requested_at,now()); END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER a_deliverable_review_clock BEFORE INSERT OR UPDATE ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.set_deliverable_review_clock();
CREATE OR REPLACE FUNCTION public.auto_approve_submitted_deliverable() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.orders; submitted boolean;
BEGIN
 IF NEW.status<>'needs_review' THEN RETURN NEW; END IF;
 submitted:=TG_OP='INSERT';
 IF TG_OP='UPDATE' THEN submitted:=OLD.status IS DISTINCT FROM 'needs_review' OR NEW.version IS DISTINCT FROM OLD.version; END IF;
 SELECT * INTO o FROM public.orders WHERE id=NEW.order_id FOR SHARE;
 IF submitted AND o.auto_approve_content AND o.review_mode_chosen_at IS NOT NULL AND public.campaign_production_open(o.id) THEN
  NEW.status:='approved'; NEW.needs_review:=false; NEW.approved_version:=NEW.version;
  INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name) VALUES(NEW.id,NEW.order_id,NEW.customer_id,'approve','Automatic mode explicitly selected for this order',NEW.customer_id,'Auto-approval');
 END IF;
 RETURN NEW;
END $$;
-- Existing update trigger remains; insert approval occurs after the row exists, preserving review FK integrity.
CREATE OR REPLACE FUNCTION public.approve_stale_reviews() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.deliverables; n integer:=0;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 FOR d IN SELECT x.* FROM public.deliverables x JOIN public.orders o ON o.id=x.order_id WHERE x.status='needs_review' AND x.customer_visible AND x.review_requested_at<=now()-interval '7 days' AND o.status='paid' AND o.archived_at IS NULL AND NOT o.automation_test AND public.campaign_production_open(o.id) FOR UPDATE OF x SKIP LOCKED LOOP
  INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name) VALUES(d.id,d.order_id,d.customer_id,'approve','No reply after 7 days',''||d.customer_id::text::uuid,'Auto-approval (7 days)');
  UPDATE public.deliverables SET status='approved',needs_review=false,approved_version=version WHERE id=d.id;
  n:=n+1;
 END LOOP;
 RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.approve_stale_reviews() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.approve_stale_reviews() TO service_role;

CREATE OR REPLACE FUNCTION public.campaign_automation_context_hash(_workspace_id uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT encode(extensions.digest(jsonb_build_object('order',o.id,'product',o.product_id,'revision',o.product_revision_id,'metadata',o.metadata,'approval',jsonb_build_object('automatic',o.auto_approve_content,'chosen_at',o.review_mode_chosen_at),'brand',(SELECT data FROM public.brand_briefs WHERE order_id=o.id),'instructions',(SELECT coalesce(submitted_data,data) FROM public.client_instructions WHERE order_id=o.id),'organization',(SELECT jsonb_build_object('name',name,'website',website_url,'answers',questionnaire_answers,'channels',selected_social_networks) FROM public.organizations WHERE id=o.organization_id))::text,'sha256'),'hex') FROM public.orders o WHERE o.id=_workspace_id
$$;
CREATE OR REPLACE FUNCTION public.review_mode_enqueue() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 PERFORM public.enqueue_campaign_automation(NEW.id,'campaign.updated'); RETURN NEW;
END $$;
CREATE TRIGGER orders_review_mode_enqueue AFTER UPDATE OF auto_approve_content,review_mode_chosen_at ON public.orders FOR EACH ROW WHEN (OLD.auto_approve_content IS DISTINCT FROM NEW.auto_approve_content OR OLD.review_mode_chosen_at IS DISTINCT FROM NEW.review_mode_chosen_at) EXECUTE FUNCTION public.review_mode_enqueue();