ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS automation_test boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND status='paid' AND archived_at IS NULL AND customer_id IS NOT NULL AND organization_id IS NOT NULL AND automation_prepared_at IS NOT NULL
  AND ((environment='live' AND payment_source='stripe' AND amount_paid_cents>0 AND (stripe_checkout_session_id IS NOT NULL OR stripe_invoice_id IS NOT NULL)) OR (automation_test AND payment_source='complimentary'));
 IF NOT FOUND THEN RETURN; END IF;
 hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error) VALUES(o.id,'operator',_event_type,hash,CASE WHEN _event_type='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN _event_type='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END),(o.id,'publishing',_event_type,hash,CASE WHEN _event_type='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN _event_type='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END) ON CONFLICT DO NOTHING;
END $$;
CREATE OR REPLACE FUNCTION public.campaign_launch_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN PERFORM public.enqueue_campaign_automation(NEW.id,'campaign.launched'); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.campaign_launch_change() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS campaign_launch_enqueue ON public.orders;
CREATE TRIGGER campaign_launch_enqueue AFTER UPDATE OF brief_locked_at ON public.orders FOR EACH ROW WHEN(OLD.brief_locked_at IS NULL AND NEW.brief_locked_at IS NOT NULL) EXECUTE FUNCTION public.campaign_launch_change();
CREATE OR REPLACE FUNCTION public.lock_due_campaigns() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.orders SET brief_locked_at=now() WHERE status='paid' AND archived_at IS NULL AND brief_locked_at IS NULL AND automation_prepared_at IS NOT NULL AND coalesce(starts_at,purchased_at,created_at)<=now()-interval '48 hours';
 GET DIAGNOSTICS n=ROW_COUNT; RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.lock_due_campaigns() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.lock_due_campaigns() TO service_role;
INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash)
SELECT o.id,t,'campaign.launched',public.campaign_automation_context_hash(o.id) FROM public.orders o CROSS JOIN unnest(array['operator','publishing']) t WHERE o.id='aca8c6ae-e8b8-41a4-9eea-f7532cf281cd' AND o.brief_locked_at IS NOT NULL ON CONFLICT DO NOTHING;