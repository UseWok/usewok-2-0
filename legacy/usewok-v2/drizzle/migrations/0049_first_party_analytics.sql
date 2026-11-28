ALTER TABLE public.funnel_events
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS path text,
  ADD COLUMN IF NOT EXISTS referrer text,
  ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS utm_source text,
  ADD COLUMN IF NOT EXISTS utm_medium text,
  ADD COLUMN IF NOT EXISTS utm_campaign text,
  ADD COLUMN IF NOT EXISTS landing_page text,
  ADD COLUMN IF NOT EXISTS device text;
CREATE INDEX IF NOT EXISTS funnel_events_created_idx ON public.funnel_events (created_at);
CREATE INDEX IF NOT EXISTS funnel_events_session_idx ON public.funnel_events (session_id);
DROP POLICY IF EXISTS "Anyone records funnel events" ON public.funnel_events;
CREATE POLICY "Anyone records funnel events" ON public.funnel_events FOR INSERT TO anon, authenticated
WITH CHECK (
  event = ANY (ARRAY['view','cta_click','blocked','back','answer','analysis_done','checkout_click','exit','page_view','session_start','pricing_viewed','questionnaire_started','questionnaire_completed','results_viewed','checkout_opened','workspace_opened','brand_brief_opened','start_work_clicked'])
  AND (user_id IS NULL OR user_id = auth.uid())
  AND length(coalesce(path,'')) <= 200 AND length(coalesce(referrer,'')) <= 200 AND length(coalesce(landing_page,'')) <= 200
  AND length(coalesce(utm_source,'')) <= 100 AND length(coalesce(utm_medium,'')) <= 100 AND length(coalesce(utm_campaign,'')) <= 100
);
CREATE OR REPLACE FUNCTION public.resolve_account_stage()
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); o record; s record;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('stage','anonymous','path','/'); END IF;
  SELECT id, fulfillment_status INTO o FROM public.orders WHERE customer_id = uid AND status = 'paid' AND archived_at IS NULL ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN
    RETURN jsonb_build_object('stage', CASE WHEN o.fulfillment_status = 'completed' THEN 'completed_workspace' ELSE 'active_workspace' END, 'path','/app/impact','order_id',o.id);
  END IF;
  SELECT * INTO s FROM public.onboarding_sessions WHERE user_id = uid;
  IF NOT FOUND THEN RETURN jsonb_build_object('stage','new','path','/onboarding'); END IF;
  IF s.completed_at IS NOT NULL OR s.phase IN ('results','recommendation') THEN
    RETURN jsonb_build_object('stage','results_ready','path','/onboarding?view=results','step',s.current_step,'answers',s.answers,'phase',s.phase);
  END IF;
  RETURN jsonb_build_object('stage','onboarding','path','/onboarding','step',s.current_step,'answers',s.answers,'phase',s.phase);
END $function$;