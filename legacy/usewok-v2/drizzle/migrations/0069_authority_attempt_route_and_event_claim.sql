ALTER TABLE public.authority_purchase_attempts ADD COLUMN IF NOT EXISTS purchase_route text;
CREATE OR REPLACE FUNCTION public.lock_authority_purchase_route(_attempt_id uuid,_route text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE a public.authority_purchase_attempts; BEGIN
IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
IF _route NOT IN ('saved_card','checkout') THEN RAISE EXCEPTION 'Invalid route'; END IF;
UPDATE public.authority_purchase_attempts SET purchase_route=coalesce(purchase_route,CASE WHEN stripe_subscription_id IS NOT NULL THEN 'saved_card' WHEN stripe_session_id IS NOT NULL THEN 'checkout' ELSE _route END),updated_at=now() WHERE id=_attempt_id RETURNING * INTO a;
RETURN to_jsonb(a); END $$;
REVOKE ALL ON FUNCTION public.lock_authority_purchase_route(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.lock_authority_purchase_route(uuid,text) TO service_role;
ALTER TABLE public.payment_events ADD COLUMN IF NOT EXISTS processing_token uuid;
ALTER TABLE public.payment_events ADD COLUMN IF NOT EXISTS processing_started_at timestamptz;
CREATE OR REPLACE FUNCTION public.claim_stripe_event(_event_id text,_event_type text,_environment text,_payload jsonb,_token uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE e public.payment_events; BEGIN
IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
IF _environment NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid environment'; END IF;
INSERT INTO public.payment_events(stripe_event_id,event_type,environment,payload) VALUES(_event_id,_event_type,_environment,_payload) ON CONFLICT(stripe_event_id) DO NOTHING;
SELECT * INTO e FROM public.payment_events WHERE stripe_event_id=_event_id FOR UPDATE;
IF e.environment<>_environment THEN RAISE EXCEPTION 'Event environment mismatch'; END IF;
IF e.processing_status IN ('processed','ignored') THEN RETURN 'done'; END IF;
IF e.processing_token IS NOT NULL AND e.processing_started_at>now()-interval '5 minutes' THEN RETURN 'busy'; END IF;
UPDATE public.payment_events SET processing_token=_token,processing_started_at=now(),updated_at=now() WHERE id=e.id;
RETURN 'acquired'; END $$;
REVOKE ALL ON FUNCTION public.claim_stripe_event(text,text,text,jsonb,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_stripe_event(text,text,text,jsonb,uuid) TO service_role;