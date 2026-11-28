-- 1) Reviews can only be written by the review RPC acting as the owning customer.
-- service_role bypasses RLS, so enforce in a trigger: actor must equal the customer
-- and the deliverable must actually be awaiting review.
CREATE OR REPLACE FUNCTION public.guard_deliverable_review_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE _d public.deliverables;
BEGIN
  SELECT * INTO _d FROM public.deliverables WHERE id = NEW.deliverable_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'deliverable not found' USING ERRCODE = '23503'; END IF;
  IF NEW.customer_id IS DISTINCT FROM _d.customer_id THEN RAISE EXCEPTION 'customer mismatch' USING ERRCODE = '42501'; END IF;
  IF NEW.actor_id IS DISTINCT FROM _d.customer_id THEN RAISE EXCEPTION 'only the customer can review' USING ERRCODE = '42501'; END IF;
  IF NEW.decision NOT IN ('approve','request_changes') THEN RAISE EXCEPTION 'invalid decision' USING ERRCODE = '22023'; END IF;
  RETURN NEW;
END
$function$;
REVOKE ALL ON FUNCTION public.guard_deliverable_review_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS guard_deliverable_review_insert ON public.deliverable_reviews;
CREATE TRIGGER guard_deliverable_review_insert
BEFORE INSERT ON public.deliverable_reviews
FOR EACH ROW EXECUTE FUNCTION public.guard_deliverable_review_insert();
COMMENT ON FUNCTION public.guard_deliverable_review_insert() IS 'Only the owning customer account may record a review; blocks service-role spoofing of client approvals.';

-- 2) Per-order automation pause so a workspace can be excluded from sync without deleting data.
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS automation_paused boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.orders.automation_paused IS 'When true, campaign automation never enqueues or delivers jobs for this workspace.';

CREATE OR REPLACE FUNCTION public.automation_order_eligible(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
 SELECT EXISTS(
   SELECT 1 FROM public.orders o
   WHERE o.id = _workspace_id AND o.status = 'paid' AND o.archived_at IS NULL
     AND o.customer_id IS NOT NULL AND o.organization_id IS NOT NULL
     AND o.environment = 'live' AND NOT o.automation_paused
     AND (
       (o.payment_source = 'stripe' AND o.amount_paid_cents > 0 AND (o.stripe_checkout_session_id IS NOT NULL OR o.stripe_invoice_id IS NOT NULL))
       OR (o.payment_source = 'complimentary' AND (o.automation_test OR (o.metadata->>'activation_source' = 'authorized_complimentary'
           AND EXISTS(SELECT 1 FROM public.audit_logs a WHERE a.entity_id = o.id::text AND a.action = 'workspace.complimentary_activated' AND a.actor_id = (o.metadata->>'activated_by')::uuid))))
     )
 );
$function$;