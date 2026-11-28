CREATE TABLE IF NOT EXISTS public.manual_fulfillment_accounts(user_id uuid PRIMARY KEY, note text, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.manual_fulfillment_accounts TO service_role;
REVOKE ALL ON public.manual_fulfillment_accounts FROM anon, authenticated;
ALTER TABLE public.manual_fulfillment_accounts ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.manual_fulfillment_accounts IS 'Owner-operated accounts: purchases never start automatic Operator work; the owner''s agent keys feed and edit the workspace. Server-only.';
INSERT INTO public.manual_fulfillment_accounts(user_id,note) VALUES('85ad63b1-14c0-4fad-990c-3b72567ef56d','Owner choice: fulfilled through the agent API only') ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid, _event_type text DEFAULT 'campaign.updated'::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE o record; hash text; ev text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') AND _event_type !~ '^content\.(revision|approved)\.[0-9a-f-]{36}\.[rv][0-9]+$' AND _event_type !~ '^campaign\.sync\.((nightly|continue)\.)?[0-9]{4}-[0-9]{2}-[0-9]{2}(T[0-9]{2})?$' THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND automation_prepared_at IS NOT NULL;
 IF NOT FOUND OR NOT public.automation_order_eligible(o.id) THEN RETURN; END IF;
 -- Owner-operated accounts never dispatch automatic work.
 IF EXISTS(SELECT 1 FROM public.manual_fulfillment_accounts m WHERE m.user_id=o.customer_id) THEN RETURN; END IF;
 IF _event_type<>'internal.preview' AND o.brief_locked_at IS NULL THEN RETURN; END IF;
 ev:=CASE WHEN _event_type='purchase.ready' THEN 'campaign.launched' ELSE _event_type END; hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error) VALUES(o.id,'operator',ev,hash,CASE WHEN ev='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN ev='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END) ON CONFLICT DO NOTHING;
END $function$;