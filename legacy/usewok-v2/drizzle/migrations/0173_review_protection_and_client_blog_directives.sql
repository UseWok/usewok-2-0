CREATE OR REPLACE FUNCTION public.approve_stale_reviews() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF; RETURN 0; END $$;
COMMENT ON FUNCTION public.approve_stale_reviews() IS 'Retained scheduler entry: Review never times out into approval.';
CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text; ev text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') AND _event_type !~ '^content\.(revision|approved)\.[0-9a-f-]{36}\.[rv][0-9]+$' AND _event_type !~ '^campaign\.sync\.((nightly|continue)\.)?[0-9]{4}-[0-9]{2}-[0-9]{2}(T[0-9]{2})?$' THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND automation_prepared_at IS NOT NULL;
 IF NOT FOUND OR NOT public.automation_order_eligible(o.id) THEN RETURN; END IF;
 IF _event_type<>'internal.preview' AND o.brief_locked_at IS NULL THEN RETURN; END IF;
 ev:=CASE WHEN _event_type='purchase.ready' THEN 'campaign.launched' ELSE _event_type END; hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error) VALUES(o.id,'operator',ev,hash,CASE WHEN ev='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN ev='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END) ON CONFLICT DO NOTHING;
END $$;
CREATE OR REPLACE FUNCTION public.signal_current_delivery_approval() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.status='approved' AND NEW.approved_version=NEW.version AND (OLD.status IS DISTINCT FROM NEW.status OR OLD.approved_version IS DISTINCT FROM NEW.approved_version) THEN PERFORM public.enqueue_campaign_automation(NEW.workspace_id,'content.approved.'||NEW.id||'.v'||NEW.version); END IF; RETURN NEW;
END $$;
CREATE TRIGGER delivery_current_approval_signal AFTER UPDATE OF status,approved_version ON public.deliverables FOR EACH ROW EXECUTE FUNCTION public.signal_current_delivery_approval();
REVOKE ALL ON FUNCTION public.signal_current_delivery_approval() FROM PUBLIC,anon,authenticated;
ALTER TABLE public.brand_studio_blogs ADD COLUMN website_url text, ADD COLUMN public_base_url text, ADD COLUMN domain_token uuid NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX studio_public_blog_address ON public.brand_studio_blogs(public_base_url) WHERE public_base_url IS NOT NULL;
CREATE TABLE public.publishing_directives(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,studio_item_id uuid NOT NULL REFERENCES public.brand_studio_items(id),version integer NOT NULL,platform text NOT NULL,state text NOT NULL DEFAULT 'pending',payload jsonb NOT NULL,public_url text,remote_content_id text,error_message text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(studio_item_id,version,platform));
GRANT SELECT ON public.publishing_directives TO authenticated; GRANT ALL ON public.publishing_directives TO service_role;
ALTER TABLE public.publishing_directives ENABLE ROW LEVEL SECURITY;
CREATE POLICY directives_owner_read ON public.publishing_directives FOR SELECT TO authenticated USING(user_id=auth.uid());