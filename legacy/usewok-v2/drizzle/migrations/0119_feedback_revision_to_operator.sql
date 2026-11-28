CREATE OR REPLACE FUNCTION public.enqueue_campaign_automation(_workspace_id uuid, _event_type text DEFAULT 'campaign.updated'::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE o record; hash text; ev text; revision boolean;
BEGIN
 IF auth.role() IS DISTINCT FROM 'service_role' AND pg_trigger_depth()=0 THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
 revision := _event_type ~ '^content\.revision\.[0-9a-f-]{36}\.r[0-9]+$';
 IF _event_type NOT IN('purchase.ready','campaign.updated','campaign.launched','internal.preview') AND NOT revision AND _event_type !~ '^campaign\.sync\.(nightly\.)?[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN RAISE EXCEPTION 'Unsupported automation event'; END IF;
 SELECT * INTO o FROM public.orders WHERE id=_workspace_id AND automation_prepared_at IS NOT NULL;
 IF NOT FOUND OR NOT public.automation_order_eligible(o.id) THEN RETURN; END IF;
 IF _event_type<>'internal.preview' AND o.brief_locked_at IS NULL THEN RETURN; END IF;
 ev:=CASE WHEN _event_type='purchase.ready' THEN 'campaign.launched' ELSE _event_type END;
 hash:=public.campaign_automation_context_hash(o.id);
 INSERT INTO public.campaign_automation_jobs(workspace_id,target,event_type,context_hash,status,last_error)
 SELECT o.id,t,ev,hash,CASE WHEN ev='internal.preview' THEN 'configuration_required' ELSE 'pending' END,CASE WHEN ev='internal.preview' THEN 'Internal preview only. No client data was sent.' ELSE NULL END
 FROM unnest(CASE WHEN revision THEN array['operator'] ELSE array['operator','publishing'] END) t ON CONFLICT DO NOTHING;
END $function$;

CREATE OR REPLACE FUNCTION public.review_deliverable(_id uuid, _decision text, _feedback text DEFAULT NULL::text)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _row public.deliverables; _name text; _review uuid; _n int;
BEGIN
  IF _decision NOT IN ('approve','request_changes') THEN RAISE EXCEPTION 'invalid decision'; END IF;
  SELECT * INTO _row FROM public.deliverables WHERE id = _id AND customer_id = auth.uid() AND customer_visible;
  IF NOT FOUND THEN RAISE EXCEPTION 'not found'; END IF;
  IF _row.status <> 'needs_review' THEN RAISE EXCEPTION 'not awaiting review'; END IF;
  SELECT coalesce(nullif(full_name,''), nullif(display_name,''), email) INTO _name FROM public.profiles WHERE id = auth.uid();
  UPDATE public.deliverables
  SET status = CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END,
      needs_review = false,
      customer_feedback = left(coalesce(_feedback,''), 2000),
      approved_version = CASE WHEN _decision = 'approve' THEN _row.version ELSE NULL END
  WHERE id = _id;
  INSERT INTO public.deliverable_reviews (deliverable_id, order_id, customer_id, decision, comment, actor_id, actor_name)
  VALUES (_row.id, _row.order_id, _row.customer_id, _decision, left(coalesce(_feedback,''), 2000), auth.uid(), _name);
  -- Requested changes are sent to Operator as one rework event per review round (stable id, no duplicates).
  IF _decision = 'request_changes' AND _row.order_id IS NOT NULL THEN
    SELECT count(*) INTO _n FROM public.deliverable_reviews WHERE deliverable_id = _row.id AND decision = 'request_changes';
    PERFORM set_config('request.jwt.claim.role', 'service_role', true);
    PERFORM public.enqueue_campaign_automation(_row.order_id, 'content.revision.' || _row.id || '.r' || _n);
  END IF;
  RETURN CASE WHEN _decision = 'approve' THEN 'approved' ELSE 'drafting' END;
END
$function$;