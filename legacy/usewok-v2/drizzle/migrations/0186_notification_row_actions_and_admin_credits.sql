-- Notifications: per-row read/unread and delete (personal rows deleted, broadcasts hidden for this user only).
ALTER TABLE public.notification_broadcast_reads ALTER COLUMN read_at DROP NOT NULL;
ALTER TABLE public.notification_broadcast_reads ADD COLUMN IF NOT EXISTS hidden_at timestamptz;

CREATE OR REPLACE FUNCTION public.my_notifications(_workspace uuid DEFAULT NULL::uuid, _limit integer DEFAULT 30)
 RETURNS TABLE(id uuid, source text, type text, title text, body text, target_url text, created_at timestamp with time zone, is_read boolean)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT * FROM (
    SELECT n.id, 'personal'::text, n.type, n.title, n.body, n.target_url, n.created_at, n.read_at IS NOT NULL
    FROM public.notifications n
    WHERE n.user_id = auth.uid()
      AND n.type NOT LIKE 'admin\_%'
      AND (n.workspace_id IS NULL OR n.workspace_id IS NOT DISTINCT FROM _workspace)
      AND NOT EXISTS (SELECT 1 FROM public.notification_type_settings s WHERE s.type = n.type AND NOT s.enabled)
    UNION ALL
    SELECT b.id, 'broadcast'::text, 'broadcast'::text, b.title, b.body, b.target_url, b.publish_at,
      EXISTS (SELECT 1 FROM public.notification_broadcast_reads r WHERE r.broadcast_id = b.id AND r.user_id = auth.uid() AND r.read_at IS NOT NULL)
    FROM public.notification_broadcasts b
    WHERE auth.uid() IS NOT NULL AND b.enabled AND b.publish_at <= now() AND (b.expires_at IS NULL OR b.expires_at > now())
      AND (b.audience = 'all' OR (b.audience = 'paid') = EXISTS (SELECT 1 FROM public.orders o WHERE o.customer_id = auth.uid() AND o.status = 'paid'))
      AND NOT EXISTS (SELECT 1 FROM public.notification_type_settings s WHERE s.type = 'broadcast' AND NOT s.enabled)
      AND NOT EXISTS (SELECT 1 FROM public.notification_broadcast_reads r WHERE r.broadcast_id = b.id AND r.user_id = auth.uid() AND r.hidden_at IS NOT NULL)
  ) list
  ORDER BY 7 DESC
  LIMIT least(greatest(coalesce(_limit, 30), 1), 50);
$function$;

CREATE OR REPLACE FUNCTION public.mark_my_notifications_read(_ids uuid[])
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE n integer := 0; m integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _ids IS NULL OR cardinality(_ids) = 0 THEN RETURN 0; END IF;
  IF cardinality(_ids) > 100 THEN RAISE EXCEPTION 'Too many notifications'; END IF;
  UPDATE public.notifications SET read_at = now() WHERE user_id = auth.uid() AND id = ANY(_ids) AND read_at IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO public.notification_broadcast_reads (broadcast_id, user_id, read_at)
    SELECT b.id, auth.uid(), now() FROM public.notification_broadcasts b WHERE b.id = ANY(_ids)
    ON CONFLICT (broadcast_id, user_id) DO UPDATE SET read_at = coalesce(public.notification_broadcast_reads.read_at, now());
  GET DIAGNOSTICS m = ROW_COUNT;
  RETURN n + m;
END $function$;

CREATE OR REPLACE FUNCTION public.set_my_notification_read(_id uuid, _read boolean)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _id IS NULL THEN RETURN false; END IF;
  UPDATE public.notifications SET read_at = CASE WHEN _read THEN coalesce(read_at, now()) ELSE NULL END
   WHERE id = _id AND user_id = auth.uid() AND type NOT LIKE 'admin\_%';
  IF FOUND THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM public.notification_broadcasts WHERE id = _id) THEN
    INSERT INTO public.notification_broadcast_reads (broadcast_id, user_id, read_at)
      VALUES (_id, auth.uid(), CASE WHEN _read THEN now() ELSE NULL END)
      ON CONFLICT (broadcast_id, user_id) DO UPDATE SET read_at = CASE WHEN _read THEN coalesce(public.notification_broadcast_reads.read_at, now()) ELSE NULL END;
    RETURN true;
  END IF;
  RETURN false;
END $function$;

CREATE OR REPLACE FUNCTION public.delete_my_notification(_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _id IS NULL THEN RETURN false; END IF;
  DELETE FROM public.notifications WHERE id = _id AND user_id = auth.uid() AND type NOT LIKE 'admin\_%';
  IF FOUND THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM public.notification_broadcasts WHERE id = _id) THEN
    INSERT INTO public.notification_broadcast_reads (broadcast_id, user_id, read_at, hidden_at)
      VALUES (_id, auth.uid(), now(), now())
      ON CONFLICT (broadcast_id, user_id) DO UPDATE SET hidden_at = now(), read_at = coalesce(public.notification_broadcast_reads.read_at, now());
    RETURN true;
  END IF;
  RETURN false;
END $function$;

REVOKE ALL ON FUNCTION public.set_my_notification_read(uuid, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.delete_my_notification(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_my_notification_read(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_my_notification(uuid) TO authenticated;

-- AI credits: staff are no longer unlimited. They get a persistent 400-credit wallet; admins can set any account's balance.
CREATE OR REPLACE FUNCTION public.ai_credit_status(_uid uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE s record; w public.ai_credit_wallets; k text; m_start timestamptz;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('unlimited',false,'balance',0,'granted',0,'source','none'); END IF;
  IF public.is_staff(_uid) THEN
    k := 'staff';
    INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
      VALUES (_uid, k, 'staff', 400, now(), now() + interval '100 years')
      ON CONFLICT (user_id, period_key) DO NOTHING;
  ELSE
    SELECT sub.stripe_subscription_id, sub.current_period_start, sub.current_period_end, p.monthly_credits INTO s
      FROM public.subscriptions sub JOIN public.ai_credit_plans p ON p.price_id = sub.price_id
     WHERE sub.user_id = _uid AND sub.environment = 'live'
       AND ((sub.status IN ('active','trialing') AND (sub.current_period_end IS NULL OR sub.current_period_end > now()))
            OR (sub.status = 'canceled' AND sub.current_period_end > now()))
     ORDER BY sub.current_period_end DESC NULLS LAST LIMIT 1;
    IF FOUND AND s.current_period_start IS NOT NULL THEN
      k := 'sub:' || s.stripe_subscription_id || ':' || extract(epoch FROM s.current_period_start)::bigint;
      INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
        VALUES (_uid, k, 'subscription', s.monthly_credits, s.current_period_start, coalesce(s.current_period_end, s.current_period_start + interval '1 month'))
        ON CONFLICT (user_id, period_key) DO NOTHING;
    ELSIF EXISTS (SELECT 1 FROM public.ai_credit_wallets WHERE user_id = _uid AND period_key = 'manual') THEN
      k := 'manual';
    ELSIF EXISTS (SELECT 1 FROM public.orders WHERE customer_id = _uid AND status = 'paid' AND archived_at IS NULL) THEN
      RETURN jsonb_build_object('unlimited',false,'balance',0,'granted',0,'source','none');
    ELSE
      m_start := date_trunc('month', now() AT TIME ZONE 'utc') AT TIME ZONE 'utc';
      k := 'free:' || to_char(now() AT TIME ZONE 'utc', 'YYYY-MM');
      INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
        VALUES (_uid, k, 'free', 20, m_start, m_start + interval '1 month')
        ON CONFLICT (user_id, period_key) DO NOTHING;
    END IF;
  END IF;
  SELECT * INTO w FROM public.ai_credit_wallets WHERE user_id = _uid AND period_key = k;
  RETURN jsonb_build_object('unlimited',false,'wallet_id',w.id,'balance',greatest(w.granted - w.used,0),'granted',w.granted,'used',w.used,'period_end',w.period_end,'source',w.source);
END $function$;

CREATE OR REPLACE FUNCTION public.admin_ai_credit_balances(_users uuid[])
 RETURNS TABLE(user_id uuid, balance numeric, granted numeric, source text)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE u uuid; st jsonb;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF _users IS NULL THEN RETURN; END IF;
  IF cardinality(_users) > 200 THEN RAISE EXCEPTION 'Too many accounts'; END IF;
  FOREACH u IN ARRAY _users LOOP
    st := public.ai_credit_status(u);
    user_id := u; balance := round(coalesce((st->>'balance')::numeric, 0), 2); granted := coalesce((st->>'granted')::numeric, 0); source := st->>'source';
    RETURN NEXT;
  END LOOP;
END $function$;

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
    VALUES (auth.uid(), 'admin', 'admin_set_ai_credits', 'ai_credit_wallets', w.id::text,
      jsonb_build_object('user_id', _user, 'balance', before), jsonb_build_object('user_id', _user, 'balance', target));
  RETURN jsonb_build_object('balance', target, 'source', w.source);
END $function$;

REVOKE ALL ON FUNCTION public.admin_ai_credit_balances(uuid[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_set_ai_credits(uuid, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ai_credit_balances(uuid[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_ai_credits(uuid, numeric) TO authenticated;