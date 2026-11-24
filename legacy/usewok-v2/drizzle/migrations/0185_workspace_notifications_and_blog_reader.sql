-- Which notification kinds reach customers (admin-controlled; missing row = enabled).
CREATE TABLE public.notification_type_settings (
  type text PRIMARY KEY CHECK (char_length(type) BETWEEN 1 AND 80),
  enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_type_settings TO authenticated;
GRANT ALL ON public.notification_type_settings TO service_role;
ALTER TABLE public.notification_type_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage notification types" ON public.notification_type_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Admin-written notifications for many accounts, optionally scheduled and switchable.
CREATE TABLE public.notification_broadcasts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 120),
  body text CHECK (body IS NULL OR char_length(body) <= 600),
  target_url text CHECK (target_url IS NULL OR target_url ~ '^(/[^/]|https://)'),
  audience text NOT NULL DEFAULT 'all' CHECK (audience IN ('all', 'paid', 'free')),
  publish_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  enabled boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at IS NULL OR expires_at > publish_at)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notification_broadcasts TO authenticated;
GRANT ALL ON public.notification_broadcasts TO service_role;
ALTER TABLE public.notification_broadcasts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage broadcasts" ON public.notification_broadcasts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.notification_broadcast_reads (
  broadcast_id uuid NOT NULL REFERENCES public.notification_broadcasts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  read_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (broadcast_id, user_id)
);
GRANT SELECT, INSERT ON public.notification_broadcast_reads TO authenticated;
GRANT ALL ON public.notification_broadcast_reads TO service_role;
ALTER TABLE public.notification_broadcast_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own broadcast reads" ON public.notification_broadcast_reads FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users mark own broadcast reads" ON public.notification_broadcast_reads FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Customer list: own notifications for this workspace (staff alerts excluded, disabled kinds hidden) + live broadcasts.
CREATE OR REPLACE FUNCTION public.my_notifications(_workspace uuid DEFAULT NULL, _limit integer DEFAULT 30)
RETURNS TABLE(id uuid, source text, type text, title text, body text, target_url text, created_at timestamptz, is_read boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT * FROM (
    SELECT n.id, 'personal'::text, n.type, n.title, n.body, n.target_url, n.created_at, n.read_at IS NOT NULL
    FROM public.notifications n
    WHERE n.user_id = auth.uid()
      AND n.type NOT LIKE 'admin\_%'
      AND (n.workspace_id IS NULL OR n.workspace_id IS NOT DISTINCT FROM _workspace)
      AND NOT EXISTS (SELECT 1 FROM public.notification_type_settings s WHERE s.type = n.type AND NOT s.enabled)
    UNION ALL
    SELECT b.id, 'broadcast'::text, 'broadcast'::text, b.title, b.body, b.target_url, b.publish_at,
      EXISTS (SELECT 1 FROM public.notification_broadcast_reads r WHERE r.broadcast_id = b.id AND r.user_id = auth.uid())
    FROM public.notification_broadcasts b
    WHERE auth.uid() IS NOT NULL AND b.enabled AND b.publish_at <= now() AND (b.expires_at IS NULL OR b.expires_at > now())
      AND (b.audience = 'all' OR (b.audience = 'paid') = EXISTS (SELECT 1 FROM public.orders o WHERE o.customer_id = auth.uid() AND o.status = 'paid'))
      AND NOT EXISTS (SELECT 1 FROM public.notification_type_settings s WHERE s.type = 'broadcast' AND NOT s.enabled)
  ) list
  ORDER BY 7 DESC
  LIMIT least(greatest(coalesce(_limit, 30), 1), 50);
$$;
REVOKE ALL ON FUNCTION public.my_notifications(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notifications(uuid, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.mark_my_notifications_read(_ids uuid[])
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer := 0; m integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF _ids IS NULL OR cardinality(_ids) = 0 THEN RETURN 0; END IF;
  IF cardinality(_ids) > 100 THEN RAISE EXCEPTION 'Too many notifications'; END IF;
  UPDATE public.notifications SET read_at = now() WHERE user_id = auth.uid() AND id = ANY(_ids) AND read_at IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  INSERT INTO public.notification_broadcast_reads (broadcast_id, user_id)
    SELECT b.id, auth.uid() FROM public.notification_broadcasts b WHERE b.id = ANY(_ids)
    ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS m = ROW_COUNT;
  RETURN n + m;
END $$;
REVOKE ALL ON FUNCTION public.mark_my_notifications_read(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_my_notifications_read(uuid[]) TO authenticated;

-- Admin view of the customer-facing kinds actually sent, with on/off state.
CREATE OR REPLACE FUNCTION public.admin_notification_types()
RETURNS TABLE(type text, sent bigint, last_sent timestamptz, enabled boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Admin only'; END IF;
  RETURN QUERY
    SELECT k.type, coalesce(c.sent, 0), c.last_sent, coalesce(s.enabled, true)
    FROM (SELECT DISTINCT n.type FROM public.notifications n WHERE n.type NOT LIKE 'admin\_%'
          UNION SELECT 'broadcast' UNION SELECT s2.type FROM public.notification_type_settings s2) k
    LEFT JOIN (SELECT n.type, count(*) AS sent, max(n.created_at) AS last_sent FROM public.notifications n GROUP BY n.type) c ON c.type = k.type
    LEFT JOIN public.notification_type_settings s ON s.type = k.type
    ORDER BY 1;
END $$;
REVOKE ALL ON FUNCTION public.admin_notification_types() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_notification_types() TO authenticated;

-- Hosted blog: accent chosen from the look's own tones, and reader subscriptions.
ALTER TABLE public.brand_studio_blogs ADD COLUMN IF NOT EXISTS accent text;

CREATE TABLE public.blog_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blog_id uuid NOT NULL REFERENCES public.brand_studio_blogs(id) ON DELETE CASCADE,
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX blog_subscribers_blog_email ON public.blog_subscribers (blog_id, lower(email));
GRANT SELECT ON public.blog_subscribers TO authenticated;
GRANT ALL ON public.blog_subscribers TO service_role;
ALTER TABLE public.blog_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Blog owners read their subscribers" ON public.blog_subscribers FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.brand_studio_blogs b WHERE b.id = blog_id AND b.user_id = auth.uid()));