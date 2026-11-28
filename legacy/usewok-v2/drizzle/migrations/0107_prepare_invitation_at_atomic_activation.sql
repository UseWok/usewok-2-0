CREATE OR REPLACE FUNCTION public.prepare_campaign_from_activation_audit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.action='workspace.complimentary_activated' THEN
  UPDATE public.orders SET automation_prepared_at=now() WHERE id::text=NEW.entity_id AND automation_prepared_at IS NULL AND payment_source='complimentary' AND status='paid' AND metadata->>'activation_source'='authorized_complimentary' AND metadata->>'activated_by'=NEW.actor_id::text;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.prepare_campaign_from_activation_audit() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER prepare_campaign_from_activation_audit AFTER INSERT ON public.audit_logs FOR EACH ROW WHEN(NEW.action='workspace.complimentary_activated') EXECUTE FUNCTION public.prepare_campaign_from_activation_audit();
COMMENT ON FUNCTION public.prepare_campaign_from_activation_audit() IS 'Prepare authorized complimentary scope in the activation transaction after fulfillment and audit; never emits production before brief launch.';