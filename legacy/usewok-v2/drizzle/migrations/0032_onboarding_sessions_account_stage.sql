CREATE TABLE public.onboarding_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  current_step integer NOT NULL DEFAULT 0,
  phase text NOT NULL DEFAULT 'questions',
  brand_url text, brand_name text, objective text,
  channels text[] NOT NULL DEFAULT '{}', audience text, target_market text,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.onboarding_sessions TO authenticated;
GRANT ALL ON public.onboarding_sessions TO service_role;
ALTER TABLE public.onboarding_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own onboarding read" ON public.onboarding_sessions FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "own onboarding insert" ON public.onboarding_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own onboarding update" ON public.onboarding_sessions FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TRIGGER onboarding_sessions_touch BEFORE UPDATE ON public.onboarding_sessions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.resolve_account_stage()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE uid uuid := auth.uid(); o record; s record;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('stage','anonymous','path','/'); END IF;
  SELECT id, fulfillment_status INTO o FROM public.orders WHERE customer_id = uid AND status = 'paid' AND archived_at IS NULL ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN
    RETURN jsonb_build_object('stage', CASE WHEN o.fulfillment_status = 'completed' THEN 'completed_workspace' ELSE 'active_workspace' END, 'path','/app/proof','order_id',o.id);
  END IF;
  SELECT * INTO s FROM public.onboarding_sessions WHERE user_id = uid;
  IF NOT FOUND THEN RETURN jsonb_build_object('stage','new','path','/onboarding'); END IF;
  IF s.completed_at IS NOT NULL OR s.phase IN ('results','recommendation') THEN
    RETURN jsonb_build_object('stage','results_ready','path','/onboarding?view=results','step',s.current_step,'answers',s.answers,'phase',s.phase);
  END IF;
  RETURN jsonb_build_object('stage','onboarding','path','/onboarding','step',s.current_step,'answers',s.answers,'phase',s.phase);
END $$;
GRANT EXECUTE ON FUNCTION public.resolve_account_stage() TO authenticated, anon;