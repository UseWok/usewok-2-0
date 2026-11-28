CREATE OR REPLACE FUNCTION public.admin_set_ai_credits(_user uuid, _balance numeric)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE st jsonb; w public.ai_credit_wallets; target numeric := round(_balance, 2); before numeric;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF _user IS NULL OR _balance IS NULL OR _balance < 0 OR _balance > 1000000 THEN RAISE EXCEPTION 'Enter a balance between 0 and 1,000,000'; END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user) THEN RAISE EXCEPTION 'Account not found'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('ai-credits:' || _user::text));
  st := public.ai_credit_status(_user);
  IF nullif(st->>'wallet_id','') IS NULL THEN
    INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
      VALUES (_user, 'manual', 'manual', 0, now(), now() + interval '100 years')
      ON CONFLICT (user_id, period_key) DO NOTHING;
    st := public.ai_credit_status(_user);
  END IF;
  SELECT * INTO w FROM public.ai_credit_wallets WHERE id = (st->>'wallet_id')::uuid FOR UPDATE;
  before := greatest(w.granted - w.used, 0);
  UPDATE public.ai_credit_wallets SET granted = w.used + target WHERE id = w.id;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
    VALUES (auth.uid(), 'user', 'admin_set_ai_credits', 'ai_credit_wallets', w.id::text,
      jsonb_build_object('user_id', _user, 'balance', before), jsonb_build_object('user_id', _user, 'balance', target));
  RETURN jsonb_build_object('balance', target, 'source', w.source);
END $function$;