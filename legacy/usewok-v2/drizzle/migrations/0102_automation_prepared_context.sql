ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS automation_prepared_at timestamptz;
UPDATE public.orders SET automation_prepared_at=now() WHERE status='paid' AND fulfillment_status='active' AND payment_source='stripe' AND environment='live';
CREATE OR REPLACE FUNCTION public.campaign_automation_context_hash(_workspace_id uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT encode(extensions.digest(jsonb_build_object('order',o.id,'product',o.product_id,'revision',o.product_revision_id,'metadata',o.metadata,'brand',(SELECT data FROM public.brand_briefs WHERE order_id=o.id),'instructions',(SELECT coalesce(submitted_data,data) FROM public.client_instructions WHERE order_id=o.id),'organization',(SELECT jsonb_build_object('name',name,'website',website_url,'answers',questionnaire_answers,'channels',selected_social_networks) FROM public.organizations WHERE id=o.organization_id))::text,'sha256'),'hex') FROM public.orders o WHERE o.id=_workspace_id
$$;
REVOKE ALL ON FUNCTION public.campaign_automation_context_hash(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.campaign_automation_context_hash(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _event_type NOT IN('purchase.ready','campaign.updated','internal.preview') THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND status='paid' AND archived_at IS NULL AND environment='live' AND payment_source='stripe' AND amount_paid_cents>0 AND customer_id IS NOT NULL AND organization_id IS NOT NULL AND automation_prepared_at IS NOT NULL AND(stripe_checkout_session_id IS NOT NULL OR stripe_invoice_id IS NOT NULL);
 IF NOT FOUND THEN RETURN; END IF;
 hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error) VALUES(o.id,'operator',_event_type,hash,CASE WHEN _event_type='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN _event_type='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END),(o.id,'publishing',_event_type,hash,CASE WHEN _event_type='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN _event_type='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END) ON CONFLICT DO NOTHING;
END $$;
CREATE OR REPLACE FUNCTION public.campaign_job_wake() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.event_type<>'internal.preview' THEN
  BEGIN PERFORM public.wake_campaign_automation(); EXCEPTION WHEN OTHERS THEN NULL; END;
 END IF; RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.campaign_prepared_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN PERFORM public.enqueue_campaign_automation(NEW.id,'purchase.ready'); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.campaign_prepared_change() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER campaign_prepared_enqueue AFTER UPDATE OF automation_prepared_at ON public.orders FOR EACH ROW WHEN(OLD.automation_prepared_at IS NULL AND NEW.automation_prepared_at IS NOT NULL) EXECUTE FUNCTION public.campaign_prepared_change();