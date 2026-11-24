CREATE OR REPLACE FUNCTION public.resolve_account_stage()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE uid uuid := auth.uid(); o record; s record;
BEGIN
  IF uid IS NULL THEN RETURN jsonb_build_object('stage','anonymous','path','/'); END IF;
  SELECT id, fulfillment_status INTO o FROM public.orders WHERE customer_id = uid AND status = 'paid' AND archived_at IS NULL ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN
    RETURN jsonb_build_object('stage', CASE WHEN o.fulfillment_status = 'completed' THEN 'completed_workspace' ELSE 'active_workspace' END, 'path','/app','order_id',o.id);
  END IF;
  SELECT * INTO s FROM public.onboarding_sessions WHERE user_id = uid;
  -- Free accounts use the workspace (nothing active until payment).
  IF NOT FOUND THEN RETURN jsonb_build_object('stage','new','path','/app'); END IF;
  IF s.completed_at IS NOT NULL OR s.phase IN ('results','recommendation') THEN
    RETURN jsonb_build_object('stage','results_ready','path','/app','step',s.current_step,'answers',s.answers,'phase',s.phase);
  END IF;
  RETURN jsonb_build_object('stage','onboarding','path','/onboarding','step',s.current_step,'answers',s.answers,'phase',s.phase);
END $function$;