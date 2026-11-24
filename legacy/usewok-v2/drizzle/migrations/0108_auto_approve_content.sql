ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS auto_approve_content boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.auto_approve_submitted_deliverable() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='needs_review' AND OLD.status IS DISTINCT FROM 'needs_review' AND EXISTS(SELECT 1 FROM public.orders o WHERE o.id=NEW.order_id AND o.auto_approve_content) THEN
  NEW.status:='approved'; NEW.needs_review:=false; NEW.approved_version:=NEW.version;
  INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name) VALUES(NEW.id,NEW.order_id,NEW.customer_id,'approve','',NEW.customer_id,'Auto-approval');
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.auto_approve_submitted_deliverable() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS auto_approve_submitted_deliverable ON public.deliverables;
CREATE TRIGGER auto_approve_submitted_deliverable BEFORE UPDATE OF status ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.auto_approve_submitted_deliverable();
CREATE OR REPLACE FUNCTION public.set_auto_approve_content(_order_id uuid,_enabled boolean) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE _name text;
BEGIN
 UPDATE public.orders SET auto_approve_content=_enabled WHERE id=_order_id AND customer_id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'not found' USING ERRCODE='42501'; END IF;
 IF _enabled THEN
  SELECT coalesce(nullif(full_name,''),nullif(display_name,''),email) INTO _name FROM public.profiles WHERE id=auth.uid();
  INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name)
   SELECT d.id,d.order_id,d.customer_id,'approve','',auth.uid(),coalesce(_name,'Auto-approval') FROM public.deliverables d WHERE d.order_id=_order_id AND d.customer_id=auth.uid() AND d.customer_visible AND d.status='needs_review';
  UPDATE public.deliverables SET status='approved',needs_review=false,approved_version=version WHERE order_id=_order_id AND customer_id=auth.uid() AND customer_visible AND status='needs_review';
 END IF;
 RETURN _enabled;
END $$;
REVOKE ALL ON FUNCTION public.set_auto_approve_content(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.set_auto_approve_content(uuid,boolean) TO authenticated;