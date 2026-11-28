CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid,_event_type text DEFAULT 'campaign.updated') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; hash text; ev text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') AND _event_type !~ '^campaign\.sync\.(nightly\.)?[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND automation_prepared_at IS NOT NULL;
 IF NOT FOUND OR NOT public.automation_order_eligible(o.id) THEN RETURN; END IF;
 IF _event_type<>'internal.preview' AND o.brief_locked_at IS NULL THEN RETURN; END IF;
 ev:=CASE WHEN _event_type='purchase.ready' THEN 'campaign.launched' ELSE _event_type END;
 hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error) SELECT o.id,t,ev,hash,CASE WHEN ev='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN ev='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END FROM unnest(array['operator','publishing']) t ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.enqueue_campaign_automation(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.enqueue_campaign_automation(uuid,text) TO service_role;
CREATE OR REPLACE FUNCTION public.reconcile_campaign_automation() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; n integer:=0; sync_event text:='campaign.sync.nightly.'||to_char(now() AT TIME ZONE 'Europe/Paris','YYYY-MM-DD'); direction_hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 FOR o IN SELECT ord.id FROM public.orders ord WHERE ord.brief_locked_at IS NOT NULL AND ord.automation_prepared_at IS NOT NULL AND public.automation_order_eligible(ord.id)
 AND (NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=ord.id AND j.event_type='campaign.launched' AND j.context_hash=public.campaign_automation_context_hash(ord.id))
 OR (extract(hour FROM now() AT TIME ZONE 'Europe/Paris')>=20 AND NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=ord.id AND j.event_type=sync_event AND j.context_hash=public.campaign_automation_context_hash(ord.id))))
 ORDER BY ord.purchased_at LIMIT 100 LOOP
 direction_hash:=public.campaign_automation_context_hash(o.id);
 IF NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=o.id AND j.event_type='campaign.launched' AND j.context_hash=direction_hash) THEN PERFORM public.enqueue_campaign_automation(o.id,'campaign.launched'); END IF;
 IF extract(hour FROM now() AT TIME ZONE 'Europe/Paris')>=20 AND NOT EXISTS(SELECT 1 FROM public.campaign_automation_jobs j WHERE j.workspace_id=o.id AND j.event_type=sync_event AND j.context_hash=direction_hash) THEN PERFORM public.enqueue_campaign_automation(o.id,sync_event); n:=n+1; END IF;
 END LOOP;
 RETURN n;
END $$;
REVOKE ALL ON FUNCTION public.reconcile_campaign_automation() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reconcile_campaign_automation() TO service_role;
COMMENT ON FUNCTION public.reconcile_campaign_automation() IS 'One dedicated nightly event per Paris date/context from 20:00; daytime internal resume never suppresses evening reconciliation; reuse slots and versions.';