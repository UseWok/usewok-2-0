CREATE OR REPLACE FUNCTION public.guard_delivery_item() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NOT NULL AND public.is_operator(auth.uid()) AND NOT public.is_staff(auth.uid()) THEN
  IF NEW.operator_id IS DISTINCT FROM OLD.operator_id OR NEW.order_id IS DISTINCT FROM OLD.order_id OR NEW.delivery_resource_id IS DISTINCT FROM OLD.delivery_resource_id OR NEW.resource_snapshot IS DISTINCT FROM OLD.resource_snapshot OR NEW.title IS DISTINCT FROM OLD.title OR NEW.customer_visible IS DISTINCT FROM OLD.customer_visible OR NEW.status IN('verified','cancelled') THEN RAISE EXCEPTION 'Operator action not allowed'; END IF;
 END IF;
 IF NEW.status IS DISTINCT FROM OLD.status THEN
  IF NEW.status='submitted' THEN NEW.completed_at:=coalesce(NEW.completed_at,now()); END IF;
  IF NEW.status IN('delivered','verified') THEN
   IF auth.uid() IS NULL AND auth.role() IS DISTINCT FROM 'service_role' AND coalesce(current_setting('app.integration_proof',true),'')<>'on' THEN RAISE EXCEPTION 'Delivered/verified requires explicit action'; END IF;
   IF coalesce(NEW.proof_url,'')='' AND coalesce(NEW.proof_note,'')='' THEN RAISE EXCEPTION 'Add proof first'; END IF;
   IF NEW.status='verified' AND coalesce(NEW.proof_url,'')='' THEN RAISE EXCEPTION 'Verified requires proof URL'; END IF;
   IF NEW.status='delivered' THEN NEW.completed_at:=coalesce(NEW.completed_at,now()); END IF;
   IF NEW.status='verified' THEN NEW.verified_at:=now();NEW.completed_at:=coalesce(NEW.completed_at,now()); END IF;
  END IF;
  IF NEW.status='blocked' AND coalesce(trim(NEW.blocked_reason),'')='' THEN RAISE EXCEPTION 'Blocked task requires reason'; END IF;
  IF OLD.status IN('delivered','verified') AND NEW.status IN('scheduled','ready','cancelled') THEN RAISE EXCEPTION 'Delivered work cannot revert to pending'; END IF;
  IF OLD.status IN('delivered','verified') AND auth.uid() IS NOT NULL AND NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'Completed work is immutable'; END IF;
 END IF;
 IF NEW.scheduled_for IS DISTINCT FROM OLD.scheduled_for AND auth.uid() IS NOT NULL THEN NEW.manually_overridden:=true;NEW.schedule_locked:=true; END IF;
 RETURN NEW;
END $$;
COMMENT ON FUNCTION public.guard_delivery_item() IS 'Permit scoped authenticated server reports with genuine evidence; never anonymous reports. Preserve completed work, and timestamp actual submissions independent of future plan dates.';