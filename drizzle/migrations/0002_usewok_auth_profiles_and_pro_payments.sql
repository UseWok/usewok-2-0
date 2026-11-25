CREATE OR REPLACE FUNCTION public.is_staff(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role IN ('owner','admin'))
$$;
CREATE OR REPLACE FUNCTION public.is_owner(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role = 'owner')
$$;
CREATE OR REPLACE FUNCTION public.is_operator(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role = 'operator')
$$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text, full_name text, display_name text, avatar_url text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_staff(auth.uid()));
CREATE POLICY "Users create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users delete own profile" ON public.profiles FOR DELETE TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.usewok_handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, display_name)
  VALUES (NEW.id, NEW.email, NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''))
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;
CREATE TRIGGER usewok_on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.usewok_handle_new_user();

CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
  stripe_subscription_id text NOT NULL UNIQUE, stripe_customer_id text NOT NULL,
  product_id text, price_id text, status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz, current_period_end timestamptz,
  cancel_at_period_end boolean DEFAULT false, environment text NOT NULL DEFAULT 'sandbox',
  unit_amount bigint, currency text, recurring_interval text, canceled_at timestamptz,
  created_at timestamptz DEFAULT now(), updated_at timestamptz DEFAULT now()
);
CREATE INDEX idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_id ON public.subscriptions(stripe_subscription_id);
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own subscription" ON public.subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid,
  stripe_session_id text UNIQUE, stripe_customer_id text, stripe_invoice_id text,
  price_id text, mode text, amount_total bigint NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'eur', status text NOT NULL DEFAULT 'paid',
  environment text NOT NULL DEFAULT 'sandbox', paid_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX payments_paid_at_idx ON public.payments (paid_at DESC);
CREATE INDEX payments_user_idx ON public.payments (user_id);
GRANT SELECT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read their own payments" ON public.payments FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.pending_checkouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_ref text NOT NULL UNIQUE,
  checkout_session_id text NOT NULL UNIQUE, email text, plan_id text NOT NULL, mode text,
  amount_total bigint, currency text, environment text NOT NULL DEFAULT 'sandbox',
  status text NOT NULL DEFAULT 'pending', claimed_by_user_id uuid, claimed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX pending_checkouts_session_idx ON public.pending_checkouts (checkout_session_id);
GRANT SELECT ON public.pending_checkouts TO authenticated;
GRANT ALL ON public.pending_checkouts TO service_role;
ALTER TABLE public.pending_checkouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can read their claimed checkout" ON public.pending_checkouts FOR SELECT TO authenticated USING (claimed_by_user_id = auth.uid());

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), customer_owner_id uuid,
  name text NOT NULL DEFAULT '', domain text, website_url text,
  audience_type text NOT NULL DEFAULT 'unknown' CHECK (audience_type IN ('b2b','b2c','mixed','unknown')),
  audience_confidence integer NOT NULL DEFAULT 0 CHECK (audience_confidence BETWEEN 0 AND 100),
  audience_source text NOT NULL DEFAULT 'automatic' CHECK (audience_source IN ('automatic','manual')),
  audience_signals jsonb NOT NULL DEFAULT '[]'::jsonb, needs_review boolean NOT NULL DEFAULT false,
  selected_social_networks text[] NOT NULL DEFAULT '{}', questionnaire_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  internal_notes text, active boolean NOT NULL DEFAULT true, archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.organizations TO authenticated;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage orgs" ON public.organizations FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Customer reads own org" ON public.organizations FOR SELECT TO authenticated USING (customer_owner_id = auth.uid());

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL UNIQUE, name text NOT NULL,
  type text NOT NULL CHECK (type IN ('one_time','subscription','upgrade')), active boolean NOT NULL DEFAULT true,
  default_duration_days integer NOT NULL DEFAULT 30 CHECK (default_duration_days BETWEEN 1 AND 365),
  stripe_product_id text, stripe_price_id text, upgrade_from_code text, description text, archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage products" ON public.products FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

CREATE TABLE public.product_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_id uuid NOT NULL REFERENCES public.products(id),
  revision_number integer NOT NULL, configuration_snapshot jsonb NOT NULL, created_by uuid,
  active_from timestamptz NOT NULL DEFAULT now(), active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, revision_number)
);
GRANT SELECT ON public.product_revisions TO authenticated;
GRANT ALL ON public.product_revisions TO service_role;
ALTER TABLE public.product_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read revisions" ON public.product_revisions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.delivery_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL,
  resource_type text NOT NULL CHECK (resource_type IN ('directory','article_platform','social_network','internal_task','other')),
  destination_url text, audience_fit text NOT NULL DEFAULT 'both' CHECK (audience_fit IN ('b2b','b2c','both')),
  supported_network text NOT NULL DEFAULT 'none' CHECK (supported_network IN ('x','linkedin','mastodon','bluesky','instagram','tiktok','none')),
  active boolean NOT NULL DEFAULT true, quality_status text NOT NULL DEFAULT 'approved' CHECK (quality_status IN ('approved','paused','archived')),
  notes text, default_task_title text, default_task_description text,
  estimated_cost_cents integer NOT NULL DEFAULT 0 CHECK (estimated_cost_cents >= 0), tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.delivery_resources TO authenticated;
GRANT ALL ON public.delivery_resources TO service_role;
ALTER TABLE public.delivery_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage resources" ON public.delivery_resources FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Operators read resources" ON public.delivery_resources FOR SELECT TO authenticated USING (public.is_operator(auth.uid()));

CREATE TABLE public.product_resource_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), product_revision_id uuid NOT NULL REFERENCES public.product_revisions(id),
  delivery_resource_id uuid REFERENCES public.delivery_resources(id), feature_type text,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 100), sort_order integer NOT NULL DEFAULT 0,
  required boolean NOT NULL DEFAULT true, audience_condition text NOT NULL DEFAULT 'both' CHECK (audience_condition IN ('b2b','b2c','both')),
  social_network_condition text, task_title_override text, task_description_override text, active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_resource_rules TO authenticated;
GRANT ALL ON public.product_resource_rules TO service_role;
ALTER TABLE public.product_resource_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read rules" ON public.product_resource_rules FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid REFERENCES public.organizations(id),
  customer_id uuid, product_id uuid REFERENCES public.products(id), product_revision_id uuid REFERENCES public.product_revisions(id),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','checkout_pending','paid','cancelled','refunded','failed')),
  fulfillment_status text NOT NULL DEFAULT 'pending' CHECK (fulfillment_status IN ('pending','active','completed','paused')),
  environment text NOT NULL DEFAULT 'sandbox', customer_email text, stripe_customer_id text,
  stripe_checkout_session_id text UNIQUE, stripe_payment_intent_id text, stripe_subscription_id text, stripe_invoice_id text UNIQUE,
  amount_paid_cents bigint NOT NULL DEFAULT 0, currency text NOT NULL DEFAULT 'eur',
  purchased_at timestamptz, starts_at timestamptz, ends_at timestamptz, parent_order_id uuid REFERENCES public.orders(id),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb, archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX orders_one_upgrade_per_parent ON public.orders(parent_order_id) WHERE parent_order_id IS NOT NULL AND status = 'paid';
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff manage orders" ON public.orders FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Customer reads own orders" ON public.orders FOR SELECT TO authenticated USING (customer_id = auth.uid());

CREATE TABLE public.payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), stripe_event_id text NOT NULL UNIQUE, event_type text NOT NULL,
  environment text NOT NULL DEFAULT 'sandbox', processed_at timestamptz,
  processing_status text NOT NULL DEFAULT 'received' CHECK (processing_status IN ('received','processed','failed','ignored')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb, error_message text,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_events TO authenticated;
GRANT ALL ON public.payment_events TO service_role;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read payment events" ON public.payment_events FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'owner'::public.app_role FROM auth.users WHERE email = 'antoinevalton954@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.products (code, name, type, active, default_duration_days, stripe_product_id, stripe_price_id, description) VALUES
  ('pass_growth_30', 'UseWok Pro — 30 days', 'one_time', true, 30, 'usewok_pro', 'pass_growth_30d', 'For SaaS teams starting SEO, AEO and GEO visibility'),
  ('pass_growth_90', 'UseWok Pro — 90 days', 'one_time', true, 90, 'usewok_pro', 'pass_growth_90d', 'For SaaS teams starting SEO, AEO and GEO visibility');

INSERT INTO public.product_revisions (product_id, revision_number, configuration_snapshot, active)
SELECT id, 1, jsonb_build_object(
  'code', code, 'name', name, 'type', 'one_time', 'duration_days', default_duration_days, 'stripe_price_id', stripe_price_id,
  'entitlements', CASE code
    WHEN 'pass_growth_30' THEN jsonb_build_object('articles',36,'brand_mentions',36,'directory_backlinks',45,'tracked_prompts_per_month',40,'ai_agent_credits',450,'competitors',5)
    ELSE jsonb_build_object('articles',108,'brand_mentions',108,'directory_backlinks',45,'tracked_prompts_per_month',40,'ai_agent_credits',1350,'competitors',5) END,
  'features', jsonb_build_array('Articles & SEO/AEO','Social brand mentions','Hosted blog','Multi-platform sync','UseWok blog article')
), true FROM public.products WHERE code IN ('pass_growth_30','pass_growth_90');

INSERT INTO public.product_resource_rules (product_revision_id, quantity, sort_order, required, audience_condition, feature_type, active)
SELECT r.id, v.quantity, v.sort_order, true, 'both', v.feature_type, true
FROM public.product_revisions r JOIN public.products p ON p.id = r.product_id
CROSS JOIN LATERAL (VALUES
  (0, 'studio_article', CASE p.code WHEN 'pass_growth_30' THEN 36 ELSE 54 END),
  (1, 'studio_article', CASE p.code WHEN 'pass_growth_30' THEN 0 ELSE 54 END),
  (2, 'studio_post', CASE p.code WHEN 'pass_growth_30' THEN 36 ELSE 54 END),
  (3, 'studio_post', CASE p.code WHEN 'pass_growth_30' THEN 0 ELSE 54 END),
  (4, 'directory', 45)
) AS v(sort_order, feature_type, quantity)
WHERE p.code IN ('pass_growth_30','pass_growth_90') AND v.quantity > 0;

CREATE OR REPLACE FUNCTION public.has_active_subscription(user_uuid uuid, check_env text DEFAULT 'live')
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.subscriptions WHERE user_id = user_uuid AND environment = check_env
    AND ((status IN ('active','trialing') AND (current_period_end IS NULL OR current_period_end > now()))
      OR (status = 'canceled' AND current_period_end > now())));
$$;
GRANT EXECUTE ON FUNCTION public.has_active_subscription(uuid, text) TO authenticated, service_role;
