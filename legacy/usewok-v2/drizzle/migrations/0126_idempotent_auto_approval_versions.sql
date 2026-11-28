CREATE OR REPLACE FUNCTION public.auto_approve_submitted_deliverable() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.status='needs_review' AND OLD.status IS DISTINCT FROM 'needs_review' AND EXISTS(SELECT 1 FROM public.orders o WHERE o.id=NEW.order_id AND o.auto_approve_content) THEN
  NEW.status:='approved'; NEW.needs_review:=false; NEW.approved_version:=NEW.version;
  IF OLD.approved_version IS DISTINCT FROM NEW.version THEN
   INSERT INTO public.deliverable_reviews(deliverable_id,order_id,customer_id,decision,comment,actor_id,actor_name) VALUES(NEW.id,NEW.order_id,NEW.customer_id,'approve','',NEW.customer_id,'Auto-approval');
  END IF;
 END IF;
 RETURN NEW;
END $$;