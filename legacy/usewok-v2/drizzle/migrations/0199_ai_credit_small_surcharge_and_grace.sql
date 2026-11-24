-- Platform factor ×4/3 applies only when the base charge is below 0.15 credits; 0.15 and above are charged at base.
CREATE OR REPLACE FUNCTION public.ai_credit_charge(_status text, _cost_usd numeric)
 RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO 'public'
AS $$
  SELECT CASE WHEN b < 0.15 THEN round(b * 4 / 3, 2) ELSE b END
  FROM (SELECT public.ai_credit_base_charge(_status, _cost_usd) AS b) x;
$$;

-- Gate: any positive available balance allows one request (the hold takes what is left); zero or less rejects.
-- ai_credit_apply already caps the debit at the remaining balance, so the wallet reaches 0 and the next request rejects.
CREATE OR REPLACE FUNCTION public.ai_credit_hold(_uid uuid, _action text, _amount numeric)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE st jsonb := public.ai_credit_status(_uid); w public.ai_credit_wallets; held numeric; avail numeric; hid uuid;
BEGIN
  IF coalesce((st->>'unlimited')::boolean,false) THEN RETURN jsonb_build_object('ok',true,'hold_id',null); END IF;
  IF nullif(st->>'wallet_id','') IS NULL THEN RETURN jsonb_build_object('ok',false,'credits',st - 'wallet_id','needed',_amount); END IF;
  SELECT * INTO w FROM public.ai_credit_wallets WHERE id = (st->>'wallet_id')::uuid FOR UPDATE;
  SELECT coalesce(sum(amount),0) INTO held FROM public.ai_credit_holds WHERE wallet_id = w.id AND released_at IS NULL AND created_at > now() - interval '15 minutes';
  avail := w.granted - w.used - held;
  IF avail <= 0 THEN RETURN jsonb_build_object('ok',false,'credits',st - 'wallet_id','needed',_amount); END IF;
  INSERT INTO public.ai_credit_holds (wallet_id, user_id, action, amount) VALUES (w.id, _uid, _action, least(_amount, avail)) RETURNING id INTO hid;
  RETURN jsonb_build_object('ok',true,'hold_id',hid);
END $$;
REVOKE ALL ON FUNCTION public.ai_credit_hold(uuid, text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_hold(uuid, text, numeric) TO service_role;
REVOKE ALL ON FUNCTION public.ai_credit_charge(text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_credit_charge(text, numeric) TO service_role;