CREATE TABLE public.campaign_automation_jobs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),workspace_id uuid NOT NULL REFERENCES public.orders(id),target text NOT NULL CHECK(target IN('operator','publishing')),event_type text NOT NULL,context_hash text NOT NULL,status text NOT NULL DEFAULT 'pending' CHECK(status IN('pending','delivering','delivered','failed','configuration_required')),attempts integer NOT NULL DEFAULT 0,next_attempt_at timestamptz NOT NULL DEFAULT now(),lease_id uuid,lease_until timestamptz,last_http_status integer,last_error text,created_at timestamptz NOT NULL DEFAULT now(),delivered_at timestamptz,UNIQUE(workspace_id,target,event_type,context_hash));
GRANT SELECT ON public.campaign_automation_jobs TO authenticated;
GRANT ALL ON public.campaign_automation_jobs TO service_role;
ALTER TABLE public.campaign_automation_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads automation status" ON public.campaign_automation_jobs FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.campaign_automation_runtime(name text PRIMARY KEY DEFAULT 'dispatcher',token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(32),'hex'));
GRANT ALL ON public.campaign_automation_runtime TO service_role;
ALTER TABLE public.campaign_automation_runtime ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.wake_campaign_automation() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE secret text;
BEGIN
 SELECT token INTO secret FROM public.campaign_automation_runtime WHERE name='dispatcher'; IF secret IS NULL THEN RETURN; END IF;
 PERFORM net.http_post(url:='https://insnzavveznkcwyzluvg.supabase.co/functions/v1/campaign-automation',headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||secret),body:='{"action":"process"}'::jsonb,timeout_milliseconds:=20000);
END $$;
CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND status='paid' AND archived_at IS NULL AND environment='live' AND payment_source='stripe' AND amount_paid_cents>0 AND customer_id IS NOT NULL AND organization_id IS NOT NULL AND(stripe_checkout_session_id IS NOT NULL OR stripe_invoice_id IS NOT NULL);
 IF NOT FOUND THEN RETURN; END IF;
 SELECT encode(extensions.digest(jsonb_build_object('order',o.id,'product',o.product_id,'revision',o.product_revision_id,'metadata',o.metadata,'brand',(SELECT data FROM public.brand_briefs WHERE order_id=o.id),'instructions',(SELECT coalesce(submitted_data,data) FROM public.client_instructions WHERE order_id=o.id),'organization',(SELECT jsonb_build_object('name',name,'website',website_url,'answers',questionnaire_answers,'channels',selected_social_networks) FROM public.organizations WHERE id=o.organization_id))::text,'sha256'),'hex') INTO hash;
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash) VALUES(o.id,'operator',_event_type,hash),(o.id,'publishing',_event_type,hash) ON CONFLICT DO NOTHING;
 PERFORM public.wake_campaign_automation();
END $$;
CREATE OR REPLACE FUNCTION public.campaign_automation_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE ws uuid;
BEGIN
 IF TG_TABLE_NAME='orders' THEN PERFORM public.enqueue_campaign_automation(NEW.id,'purchase.ready');
 ELSIF TG_TABLE_NAME='organizations' THEN FOR ws IN SELECT id FROM public.orders WHERE organization_id=NEW.id LOOP PERFORM public.enqueue_campaign_automation(ws); END LOOP;
 ELSIF TG_TABLE_NAME='client_instructions' THEN IF TG_OP='INSERT' OR NEW.submitted_data IS DISTINCT FROM OLD.submitted_data OR(NEW.submitted_data IS NULL AND NEW.data IS DISTINCT FROM OLD.data) THEN PERFORM public.enqueue_campaign_automation(NEW.order_id); END IF;
 ELSE PERFORM public.enqueue_campaign_automation(NEW.order_id); END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER campaign_order_enqueue AFTER INSERT OR UPDATE OF customer_id,organization_id,status,product_id,product_revision_id,metadata ON public.orders FOR EACH ROW EXECUTE FUNCTION public.campaign_automation_change();
CREATE TRIGGER campaign_brief_enqueue AFTER INSERT OR UPDATE OF data ON public.brand_briefs FOR EACH ROW EXECUTE FUNCTION public.campaign_automation_change();
CREATE TRIGGER campaign_instructions_enqueue AFTER INSERT OR UPDATE OF data,submitted_data ON public.client_instructions FOR EACH ROW EXECUTE FUNCTION public.campaign_automation_change();
CREATE TRIGGER campaign_company_enqueue AFTER UPDATE OF name,website_url,questionnaire_answers,selected_social_networks ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.campaign_automation_change();
CREATE OR REPLACE FUNCTION public.claim_campaign_automation(_job_id uuid,_lease_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE result jsonb;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 UPDATE public.campaign_automation_jobs SET status='delivering',lease_id=_lease_id,lease_until=now()+interval '90 seconds',attempts=attempts+1 WHERE id=_job_id AND(status IN('pending','failed','configuration_required') OR(status='delivering' AND lease_until<now())) RETURNING to_jsonb(campaign_automation_jobs.*) INTO result; RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.wake_campaign_automation(),public.enqueue_campaign_automation(uuid,text),public.campaign_automation_change(),public.claim_campaign_automation(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.wake_campaign_automation(),public.enqueue_campaign_automation(uuid,text),public.claim_campaign_automation(uuid,uuid) TO service_role;