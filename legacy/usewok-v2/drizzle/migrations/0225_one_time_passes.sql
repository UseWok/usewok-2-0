DO $$
DECLARE p record; pid uuid; rid uuid; f record; left_q int; part int; so int;
BEGIN
  FOR p IN SELECT * FROM (VALUES
    ('pass_starter_30','Starter — 30 days','pass_starter_30d',30,18,18,30),
    ('pass_growth_30','Growth — 30 days','pass_growth_30d',30,36,36,45),
    ('pass_scale_30','Scale — 30 days','pass_scale_30d',30,60,60,60),
    ('pass_starter_90','Starter — 90 days','pass_starter_90d',90,54,54,30),
    ('pass_growth_90','Growth — 90 days','pass_growth_90d',90,108,108,45),
    ('pass_scale_90','Scale — 90 days','pass_scale_90d',90,180,180,60)) AS t(code,name,price,days,articles,posts,dirs)
  LOOP
    IF EXISTS (SELECT 1 FROM public.products WHERE code = p.code) THEN CONTINUE; END IF;
    INSERT INTO public.products(code, name, type, active, default_duration_days, stripe_price_id, description)
      VALUES (p.code, p.name, 'one_time', true, p.days, p.price, 'One-time pass')
      RETURNING id INTO pid;
    INSERT INTO public.product_revisions(product_id, revision_number, configuration_snapshot, active)
      VALUES (pid, 1, jsonb_build_object('code', p.code, 'name', p.name, 'type', 'one_time', 'duration_days', p.days, 'stripe_price_id', p.price,
        'rules', jsonb_build_array(
          jsonb_build_object('feature_type','studio_article','quantity',p.articles),
          jsonb_build_object('feature_type','studio_post','quantity',p.posts),
          jsonb_build_object('feature_type','directory','quantity',p.dirs))), true)
      RETURNING id INTO rid;
    so := 0;
    -- A rule holds at most 100 units: larger quantities are split into equal rows (quotas sum them).
    FOR f IN SELECT * FROM (VALUES ('studio_article', p.articles), ('studio_post', p.posts), ('directory', p.dirs)) AS x(ft, q) LOOP
      left_q := f.q;
      WHILE left_q > 0 LOOP
        part := CASE WHEN left_q > 100 THEN ceil(left_q / 2.0)::int ELSE left_q END;
        INSERT INTO public.product_resource_rules(product_revision_id, quantity, sort_order, required, audience_condition, feature_type, active)
          VALUES (rid, part, so, true, 'both', f.ft, true);
        so := so + 1; left_q := left_q - part;
      END LOOP;
    END LOOP;
  END LOOP;
END $$;

UPDATE public.products SET active = false WHERE code IN ('plan_starter','plan_growth','plan_scale');

INSERT INTO public.ai_credit_plans(price_id, monthly_credits, label) VALUES
  ('pass_starter_30d', 200, 'Starter 30 days'), ('pass_growth_30d', 450, 'Growth 30 days'), ('pass_scale_30d', 900, 'Scale 30 days'),
  ('pass_starter_90d', 600, 'Starter 90 days'), ('pass_growth_90d', 1350, 'Growth 90 days'), ('pass_scale_90d', 2700, 'Scale 90 days')
ON CONFLICT (price_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.campaign_competitor_limit(_order_id uuid)
 RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN _order_id IS NULL THEN 1
    ELSE COALESCE((
      SELECT CASE p.code WHEN 'growth' THEN 5 WHEN 'allin' THEN 5 WHEN 'bundle' THEN 10
        WHEN 'plan_starter' THEN 1 WHEN 'plan_growth' THEN 3 WHEN 'plan_scale' THEN 10
        WHEN 'pass_starter_30' THEN 1 WHEN 'pass_starter_90' THEN 1
        WHEN 'pass_growth_30' THEN 3 WHEN 'pass_growth_90' THEN 3
        WHEN 'pass_scale_30' THEN 10 WHEN 'pass_scale_90' THEN 10 ELSE 3 END
      FROM public.orders o LEFT JOIN public.products p ON p.id = o.product_id
      WHERE o.id = _order_id
    ), 3)
  END
$function$;

CREATE OR REPLACE FUNCTION public.ai_credit_status(_uid uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE s record; ps record; w public.ai_credit_wallets; k text; m_start timestamptz;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('unlimited',false,'balance',0,'granted',0,'source','none'); END IF;
  IF public.is_staff(_uid) THEN
    k := 'staff';
    INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
      VALUES (_uid, k, 'staff', 400, now(), now() + interval '100 years')
      ON CONFLICT (user_id, period_key) DO NOTHING;
  ELSE
    SELECT o.id, o.starts_at, o.ends_at, cp.monthly_credits INTO ps
      FROM public.orders o JOIN public.products pr ON pr.id = o.product_id JOIN public.ai_credit_plans cp ON cp.price_id = pr.stripe_price_id
     WHERE o.customer_id = _uid AND o.status = 'paid' AND o.archived_at IS NULL AND o.environment = 'live'
       AND pr.code LIKE 'pass\_%' AND coalesce(o.ends_at, now() + interval '1 day') > now()
     ORDER BY o.ends_at DESC NULLS LAST LIMIT 1;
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
    ELSIF ps.id IS NOT NULL THEN
      -- One-time pass: one wallet per paid order, valid for the whole pass window.
      k := 'pass:' || ps.id::text;
      INSERT INTO public.ai_credit_wallets (user_id, period_key, source, granted, period_start, period_end)
        VALUES (_uid, k, 'subscription', ps.monthly_credits, coalesce(ps.starts_at, now()), coalesce(ps.ends_at, now() + interval '30 days'))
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