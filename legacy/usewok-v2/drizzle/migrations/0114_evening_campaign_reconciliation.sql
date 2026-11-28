CREATE OR REPLACE FUNCTION public.reconcile_campaign_automation() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o record; n integer:=0; day_key text:=to_char(now() AT TIME ZONE 'Europe/Paris','YYYY-MM-DD'); sync_event text; direction_hash text;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 sync_event:='campaign.sync.'||day_key;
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
COMMENT ON FUNCTION public.reconcile_campaign_automation() IS 'Paris evening reconciliation from 20:00 using existing dispatcher: one event per date/context, bounded 100 due workspaces, stable slot IDs, includes complete campaigns for changed external schedules.';