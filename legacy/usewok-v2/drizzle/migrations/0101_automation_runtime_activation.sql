CREATE OR REPLACE FUNCTION public.activate_campaign_automation_runtime() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 INSERT INTO public.campaign_automation_runtime(name) VALUES('dispatcher') ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.activate_campaign_automation_runtime() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.activate_campaign_automation_runtime() TO service_role;
CREATE OR REPLACE FUNCTION public.campaign_job_wake() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.event_type<>'internal.preview' THEN PERFORM public.wake_campaign_automation(); END IF; RETURN NEW;
END $$;
CREATE TRIGGER campaign_job_wake AFTER INSERT ON public.campaign_automation_jobs FOR EACH ROW EXECUTE FUNCTION public.campaign_job_wake();
REVOKE ALL ON FUNCTION public.campaign_job_wake() FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND status='paid' AND archived_at IS NULL AND environment='live' AND payment_source='stripe' AND amount_paid_cents>0 AND customer_id IS NOT NULL AND organization_id IS NOT NULL AND(stripe_checkout_session_id IS NOT NULL OR stripe_invoice_id IS NOT NULL);
 IF NOT FOUND THEN RETURN; END IF;
 SELECT encode(extensions.digest(jsonb_build_object('order',o.id,'product',o.product_id,'revision',o.product_revision_id,'metadata',o.metadata,'brand',(SELECT data FROM public.brand_briefs WHERE order_id=o.id),'instructions',(SELECT coalesce(submitted_data,data) FROM public.client_instructions WHERE order_id=o.id),'organization',(SELECT jsonb_build_object('name',name,'website',website_url,'answers',questionnaire_answers,'channels',selected_social_networks) FROM public.organizations WHERE id=o.organization_id))::text,'sha256'),'hex') INTO hash;
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash) VALUES(o.id,'operator',_event_type,hash),(o.id,'publishing',_event_type,hash) ON CONFLICT DO NOTHING;
END $$;