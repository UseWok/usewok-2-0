
-- Role helpers
CREATE OR REPLACE FUNCTION public.is_staff(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role IN ('owner','admin'))
$$;
CREATE OR REPLACE FUNCTION public.is_owner(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role = 'owner')
$$;
CREATE OR REPLACE FUNCTION public.is_operator(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid AND role = 'operator')
$$;

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
CREATE POLICY "Staff read profiles" ON public.profiles FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Staff read roles" ON public.user_roles FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- Tables
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_owner_id uuid,
  name text NOT NULL DEFAULT '',
  domain text,
  website_url text,
  audience_type text NOT NULL DEFAULT 'unknown' CHECK (audience_type IN ('b2b','b2c','mixed','unknown')),
  audience_confidence integer NOT NULL DEFAULT 0 CHECK (audience_confidence BETWEEN 0 AND 100),
  audience_source text NOT NULL DEFAULT 'automatic' CHECK (audience_source IN ('automatic','manual')),
  audience_signals jsonb NOT NULL DEFAULT '[]'::jsonb,
  needs_review boolean NOT NULL DEFAULT false,
  selected_social_networks text[] NOT NULL DEFAULT '{}',
  questionnaire_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  internal_notes text,
  active boolean NOT NULL DEFAULT true,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('one_time','subscription','upgrade')),
  active boolean NOT NULL DEFAULT true,
  default_duration_days integer NOT NULL DEFAULT 7 CHECK (default_duration_days BETWEEN 1 AND 365),
  stripe_product_id text,
  stripe_price_id text,
  upgrade_from_code text,
  description text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.product_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id),
  revision_number integer NOT NULL,
  configuration_snapshot jsonb NOT NULL,
  created_by uuid,
  active_from timestamptz NOT NULL DEFAULT now(),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, revision_number)
);
CREATE TABLE public.delivery_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  resource_type text NOT NULL CHECK (resource_type IN ('directory','article_platform','social_network','internal_task','other')),
  destination_url text,
  audience_fit text NOT NULL DEFAULT 'both' CHECK (audience_fit IN ('b2b','b2c','both')),
  supported_network text NOT NULL DEFAULT 'none' CHECK (supported_network IN ('x','linkedin','mastodon','bluesky','instagram','tiktok','none')),
  active boolean NOT NULL DEFAULT true,
  quality_status text NOT NULL DEFAULT 'approved' CHECK (quality_status IN ('approved','paused','archived')),
  notes text,
  default_task_title text,
  default_task_description text,
  estimated_cost_cents integer NOT NULL DEFAULT 0 CHECK (estimated_cost_cents >= 0),
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.product_resource_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_revision_id uuid NOT NULL REFERENCES public.product_revisions(id),
  delivery_resource_id uuid REFERENCES public.delivery_resources(id),
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 100),
  sort_order integer NOT NULL DEFAULT 0,
  required boolean NOT NULL DEFAULT true,
  audience_condition text NOT NULL DEFAULT 'both' CHECK (audience_condition IN ('b2b','b2c','both')),
  social_network_condition text,
  task_title_override text,
  task_description_override text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES public.organizations(id),
  customer_id uuid,
  product_id uuid REFERENCES public.products(id),
  product_revision_id uuid REFERENCES public.product_revisions(id),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','checkout_pending','paid','cancelled','refunded','failed')),
  fulfillment_status text NOT NULL DEFAULT 'pending' CHECK (fulfillment_status IN ('pending','active','completed','paused')),
  environment text NOT NULL DEFAULT 'live',
  customer_email text,
  stripe_customer_id text,
  stripe_checkout_session_id text UNIQUE,
  stripe_payment_intent_id text,
  stripe_subscription_id text,
  stripe_invoice_id text UNIQUE,
  amount_paid_cents bigint NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'usd',
  purchased_at timestamptz,
  starts_at timestamptz,
  ends_at timestamptz,
  parent_order_id uuid REFERENCES public.orders(id),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX orders_one_upgrade_per_parent ON public.orders(parent_order_id) WHERE parent_order_id IS NOT NULL AND status = 'paid';
CREATE TABLE public.order_delivery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id),
  delivery_resource_id uuid REFERENCES public.delivery_resources(id),
  rule_id uuid,
  title text NOT NULL,
  description text,
  resource_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','ready','in_progress','submitted','delivered','verified','blocked','cancelled')),
  blocked_reason text,
  scheduled_for timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  verified_at timestamptz,
  proof_url text,
  proof_note text,
  schedule_locked boolean NOT NULL DEFAULT false,
  manually_overridden boolean NOT NULL DEFAULT false,
  operator_id uuid,
  customer_visible boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX odi_order ON public.order_delivery_items(order_id);
CREATE INDEX odi_sched ON public.order_delivery_items(scheduled_for);
CREATE TABLE public.payment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_event_id text NOT NULL UNIQUE,
  event_type text NOT NULL,
  environment text NOT NULL DEFAULT 'live',
  processed_at timestamptz,
  processing_status text NOT NULL DEFAULT 'received' CHECK (processing_status IN ('received','processed','failed','ignored')),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.integration_settings (
  provider text PRIMARY KEY CHECK (provider IN ('stripe','email')),
  enabled boolean NOT NULL DEFAULT true,
  public_configuration jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_health_check_at timestamptz,
  last_health_status text,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_type text NOT NULL DEFAULT 'user' CHECK (actor_type IN ('user','system','stripe_webhook','scheduled_job')),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_created ON public.audit_logs(created_at DESC);

-- Grants
GRANT SELECT, INSERT, UPDATE ON public.organizations, public.products, public.delivery_resources, public.orders, public.order_delivery_items, public.integration_settings TO authenticated;
GRANT SELECT ON public.product_revisions, public.product_resource_rules, public.payment_events, public.audit_logs TO authenticated;
GRANT ALL ON public.organizations, public.products, public.product_revisions, public.delivery_resources, public.product_resource_rules, public.orders, public.order_delivery_items, public.payment_events, public.integration_settings, public.audit_logs TO service_role;

-- RLS
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_resource_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_delivery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff manage orgs" ON public.organizations FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Customer reads own org" ON public.organizations FOR SELECT TO authenticated USING (customer_owner_id = auth.uid());
CREATE POLICY "Staff manage products" ON public.products FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Staff read revisions" ON public.product_revisions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Staff manage resources" ON public.delivery_resources FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Operators read resources" ON public.delivery_resources FOR SELECT TO authenticated USING (public.is_operator(auth.uid()));
CREATE POLICY "Staff read rules" ON public.product_resource_rules FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Staff manage orders" ON public.orders FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Customer reads own orders" ON public.orders FOR SELECT TO authenticated USING (customer_id = auth.uid());
CREATE POLICY "Operator reads assigned orders" ON public.orders FOR SELECT TO authenticated USING (public.is_operator(auth.uid()) AND EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = orders.id AND i.operator_id = auth.uid()));
CREATE POLICY "Staff manage items" ON public.order_delivery_items FOR ALL TO authenticated USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));
CREATE POLICY "Operator reads assigned items" ON public.order_delivery_items FOR SELECT TO authenticated USING (operator_id = auth.uid() AND public.is_operator(auth.uid()));
CREATE POLICY "Operator updates assigned items" ON public.order_delivery_items FOR UPDATE TO authenticated USING (operator_id = auth.uid() AND public.is_operator(auth.uid())) WITH CHECK (operator_id = auth.uid());
CREATE POLICY "Customer reads visible items" ON public.order_delivery_items FOR SELECT TO authenticated USING (customer_visible AND status IN ('in_progress','submitted','delivered','verified') AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid()));
CREATE POLICY "Staff read payment events" ON public.payment_events FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Staff read integrations" ON public.integration_settings FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Owner updates integrations" ON public.integration_settings FOR UPDATE TO authenticated USING (public.is_owner(auth.uid())) WITH CHECK (public.is_owner(auth.uid()));
CREATE POLICY "Staff read audit" ON public.audit_logs FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

-- Audit trigger
CREATE OR REPLACE FUNCTION public.audit_row() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE actor uuid := auth.uid(); kind text := coalesce(nullif(current_setting('app.actor_type', true), ''), CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END);
BEGIN
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
  VALUES (actor, kind, lower(TG_OP), TG_TABLE_NAME,
    CASE WHEN TG_OP = 'DELETE' THEN OLD.id::text ELSE NEW.id::text END,
    CASE WHEN TG_OP = 'INSERT' THEN NULL ELSE to_jsonb(OLD) END,
    CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END);
  RETURN COALESCE(NEW, OLD);
END $$;
CREATE OR REPLACE FUNCTION public.touch_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at := now(); RETURN NEW; END $$;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['organizations','products','product_revisions','delivery_resources','product_resource_rules','orders','order_delivery_items','integration_settings'] LOOP
    EXECUTE format('CREATE TRIGGER %I_audit AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.audit_row()', t, t);
    EXECUTE format('CREATE TRIGGER %I_touch BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()', t, t);
  END LOOP;
END $$;

-- Delivery item guard: explicit proof for delivered/verified, reason for blocked, manual moves lock
CREATE OR REPLACE FUNCTION public.guard_delivery_item() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status IN ('delivered','verified') THEN
      IF auth.uid() IS NULL AND coalesce(current_setting('app.integration_proof', true), '') <> 'on' THEN
        RAISE EXCEPTION 'Delivered/verified requires an explicit action';
      END IF;
      IF coalesce(NEW.proof_url, '') = '' AND coalesce(NEW.proof_note, '') = '' THEN
        RAISE EXCEPTION 'Add a proof URL or proof note first';
      END IF;
      IF NEW.status = 'verified' AND coalesce(NEW.proof_url, '') = '' THEN
        RAISE EXCEPTION 'Verified requires a proof URL';
      END IF;
      IF NEW.status = 'delivered' THEN NEW.completed_at := coalesce(NEW.completed_at, now()); END IF;
      IF NEW.status = 'verified' THEN NEW.verified_at := now(); NEW.completed_at := coalesce(NEW.completed_at, now()); END IF;
    END IF;
    IF NEW.status = 'blocked' AND coalesce(trim(NEW.blocked_reason), '') = '' THEN
      RAISE EXCEPTION 'A blocked task needs a reason';
    END IF;
    IF OLD.status IN ('delivered','verified') AND NEW.status IN ('scheduled','ready','cancelled') AND coalesce(current_setting('app.recalc', true), '') = 'on' THEN
      RAISE EXCEPTION 'Delivered work cannot be changed by recalculation';
    END IF;
  END IF;
  IF NEW.scheduled_for IS DISTINCT FROM OLD.scheduled_for AND coalesce(current_setting('app.recalc', true), '') <> 'on' AND auth.uid() IS NOT NULL THEN
    NEW.manually_overridden := true;
    NEW.schedule_locked := true;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER odi_guard BEFORE UPDATE ON public.order_delivery_items FOR EACH ROW EXECUTE FUNCTION public.guard_delivery_item();

-- Planning: compute the ideal schedule for an order against a revision
CREATE OR REPLACE FUNCTION public.plan_order(_order_id uuid, _revision_id uuid DEFAULT NULL)
RETURNS TABLE(idx integer, rule_id uuid, delivery_resource_id uuid, title text, description text, resource_snapshot jsonb, scheduled_for timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE o record; rev uuid; aud text := 'unknown'; nets text[] := '{}'; dur integer; n integer; st timestamptz;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id;
  IF NOT FOUND THEN RETURN; END IF;
  rev := coalesce(_revision_id, o.product_revision_id);
  IF o.organization_id IS NOT NULL THEN
    SELECT audience_type, selected_social_networks INTO aud, nets FROM public.organizations WHERE id = o.organization_id;
  END IF;
  SELECT coalesce((configuration_snapshot->>'duration_days')::int, 7) INTO dur FROM public.product_revisions WHERE id = rev;
  IF o.starts_at IS NOT NULL AND o.ends_at IS NOT NULL THEN
    dur := greatest(1, ceil(extract(epoch FROM (o.ends_at - o.starts_at)) / 86400.0)::int);
  END IF;
  st := date_trunc('day', coalesce(o.starts_at, o.purchased_at, now()));
  RETURN QUERY
  WITH expanded AS (
    SELECT r.id AS rid, r.sort_order, g AS copy, d.id AS did,
      coalesce(nullif(r.task_title_override,''), nullif(d.default_task_title,''), d.name, 'Internal task') AS t,
      coalesce(nullif(r.task_description_override,''), d.default_task_description) AS ds,
      CASE WHEN d.id IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('name', d.name, 'type', d.resource_type, 'url', d.destination_url, 'audience_fit', d.audience_fit, 'network', d.supported_network) END AS snap
    FROM public.product_resource_rules r
    LEFT JOIN public.delivery_resources d ON d.id = r.delivery_resource_id
    CROSS JOIN LATERAL generate_series(1, r.quantity) g
    WHERE r.product_revision_id = rev AND r.active
      AND (d.id IS NULL OR (d.active AND d.quality_status = 'approved'))
      AND (r.audience_condition = 'both' OR r.audience_condition = aud OR aud = 'mixed')
      AND (d.id IS NULL OR d.audience_fit = 'both' OR d.audience_fit = aud OR aud = 'mixed')
      AND (r.social_network_condition IS NULL OR r.social_network_condition = ANY(nets))
  ), numbered AS (
    SELECT e.*, (row_number() OVER (ORDER BY e.sort_order, e.rid, e.copy) - 1)::int AS i, count(*) OVER ()::int AS total FROM expanded e
  )
  SELECT nb.i, nb.rid, nb.did, nb.t, nb.ds, nb.snap,
    st + make_interval(days => CASE WHEN nb.total <= 1 THEN 0 ELSE floor(nb.i * (dur - 1)::numeric / (nb.total - 1))::int END)
  FROM numbered nb ORDER BY nb.i;
END $$;

-- Generate items once for a paid order (idempotent)
CREATE OR REPLACE FUNCTION public.generate_order_items(_order_id uuid) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c integer;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF EXISTS (SELECT 1 FROM public.order_delivery_items WHERE order_id = _order_id) THEN RETURN 0; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.orders WHERE id = _order_id AND status = 'paid') THEN RETURN 0; END IF;
  INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, rule_id, title, description, resource_snapshot, scheduled_for, sort_order, status)
  SELECT _order_id, p.delivery_resource_id, p.rule_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx,
    CASE WHEN p.scheduled_for <= now() THEN 'ready' ELSE 'scheduled' END
  FROM public.plan_order(_order_id) p;
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.orders SET fulfillment_status = 'active' WHERE id = _order_id AND fulfillment_status = 'pending';
  RETURN c;
END $$;

-- Preview/apply recalculation of pending unlocked items only
CREATE OR REPLACE FUNCTION public.recalc_pending(_order_id uuid, _revision_id uuid DEFAULT NULL, _apply boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE added jsonb; removed jsonb; moved jsonb;
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  CREATE TEMP TABLE IF NOT EXISTS _plan(k text, rule_id uuid, delivery_resource_id uuid, title text, description text, resource_snapshot jsonb, scheduled_for timestamptz, idx int) ON COMMIT DROP;
  CREATE TEMP TABLE IF NOT EXISTS _cur(id uuid, k text, status text, locked boolean, scheduled_for timestamptz, title text) ON COMMIT DROP;
  DELETE FROM _plan; DELETE FROM _cur;
  INSERT INTO _plan SELECT coalesce(p.delivery_resource_id::text, 'internal:' || p.title) || '#' || row_number() OVER (PARTITION BY coalesce(p.delivery_resource_id::text, 'internal:' || p.title) ORDER BY p.idx),
    p.rule_id, p.delivery_resource_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx FROM public.plan_order(_order_id, _revision_id) p;
  INSERT INTO _cur SELECT i.id, coalesce(i.delivery_resource_id::text, 'internal:' || i.title) || '#' || row_number() OVER (PARTITION BY coalesce(i.delivery_resource_id::text, 'internal:' || i.title) ORDER BY i.sort_order, i.created_at),
    i.status, (i.schedule_locked OR i.manually_overridden OR i.status NOT IN ('scheduled','ready')), i.scheduled_for, i.title
    FROM public.order_delivery_items i WHERE i.order_id = _order_id AND i.status <> 'cancelled' AND i.rule_id IS NOT NULL;
  SELECT coalesce(jsonb_agg(jsonb_build_object('title', p.title, 'scheduled_for', p.scheduled_for) ORDER BY p.idx), '[]') INTO added FROM _plan p WHERE NOT EXISTS (SELECT 1 FROM _cur c WHERE c.k = p.k);
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'scheduled_for', c.scheduled_for)), '[]') INTO removed FROM _cur c WHERE NOT c.locked AND NOT EXISTS (SELECT 1 FROM _plan p WHERE p.k = c.k);
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'from', c.scheduled_for, 'to', p.scheduled_for)), '[]') INTO moved FROM _cur c JOIN _plan p ON p.k = c.k WHERE NOT c.locked AND c.scheduled_for <> p.scheduled_for;
  IF _apply THEN
    PERFORM set_config('app.recalc', 'on', true);
    UPDATE public.order_delivery_items i SET status = 'cancelled' FROM _cur c WHERE i.id = c.id AND NOT c.locked AND NOT EXISTS (SELECT 1 FROM _plan p WHERE p.k = c.k);
    UPDATE public.order_delivery_items i SET scheduled_for = p.scheduled_for, sort_order = p.idx FROM _cur c JOIN _plan p ON p.k = c.k WHERE i.id = c.id AND NOT c.locked;
    INSERT INTO public.order_delivery_items(order_id, delivery_resource_id, rule_id, title, description, resource_snapshot, scheduled_for, sort_order, status)
      SELECT _order_id, p.delivery_resource_id, p.rule_id, p.title, p.description, p.resource_snapshot, p.scheduled_for, p.idx,
        CASE WHEN p.scheduled_for <= now() THEN 'ready' ELSE 'scheduled' END
      FROM _plan p WHERE NOT EXISTS (SELECT 1 FROM _cur c WHERE c.k = p.k);
    IF _revision_id IS NOT NULL THEN UPDATE public.orders SET product_revision_id = _revision_id WHERE id = _order_id; END IF;
    PERFORM set_config('app.recalc', 'off', true);
  END IF;
  RETURN jsonb_build_object('added', added, 'removed', removed, 'rescheduled', moved);
END $$;

-- Publish a new immutable revision
CREATE OR REPLACE FUNCTION public.publish_product_revision(_product_id uuid, _rules jsonb) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p record; nextn int; rid uuid; r jsonb; i int := 0;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT * INTO p FROM public.products WHERE id = _product_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown product'; END IF;
  SELECT coalesce(max(revision_number), 0) + 1 INTO nextn FROM public.product_revisions WHERE product_id = _product_id;
  UPDATE public.product_revisions SET active = false WHERE product_id = _product_id AND active;
  INSERT INTO public.product_revisions(product_id, revision_number, configuration_snapshot, created_by)
  VALUES (_product_id, nextn, jsonb_build_object('code', p.code, 'name', p.name, 'type', p.type, 'duration_days', p.default_duration_days, 'stripe_price_id', p.stripe_price_id, 'rules', coalesce(_rules, '[]'::jsonb)), auth.uid())
  RETURNING id INTO rid;
  FOR r IN SELECT * FROM jsonb_array_elements(coalesce(_rules, '[]'::jsonb)) LOOP
    INSERT INTO public.product_resource_rules(product_revision_id, delivery_resource_id, quantity, sort_order, required, audience_condition, social_network_condition, task_title_override, task_description_override)
    VALUES (rid, nullif(r->>'delivery_resource_id','')::uuid, greatest(1, coalesce((r->>'quantity')::int, 1)), i,
      coalesce((r->>'required')::boolean, true), coalesce(nullif(r->>'audience_condition',''), 'both'), nullif(r->>'social_network_condition',''),
      nullif(r->>'task_title_override',''), nullif(r->>'task_description_override',''));
    i := i + 1;
  END LOOP;
  RETURN rid;
END $$;

-- Preview a schedule for a draft configuration (no writes)
CREATE OR REPLACE FUNCTION public.preview_schedule(_duration int, _rules jsonb, _audience text DEFAULT 'unknown', _networks text[] DEFAULT '{}')
RETURNS TABLE(idx int, title text, day_offset int) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH x AS (
    SELECT (e.ord - 1) AS ro, g, coalesce(nullif(e.r->>'task_title_override',''), d.default_task_title, d.name, 'Internal task') AS t
    FROM jsonb_array_elements(coalesce(_rules,'[]'::jsonb)) WITH ORDINALITY e(r, ord)
    LEFT JOIN public.delivery_resources d ON d.id = nullif(e.r->>'delivery_resource_id','')::uuid
    CROSS JOIN LATERAL generate_series(1, greatest(1, coalesce((e.r->>'quantity')::int,1))) g
    WHERE public.is_staff(auth.uid())
      AND (d.id IS NULL OR (d.active AND d.quality_status='approved'))
      AND (coalesce(e.r->>'audience_condition','both') = 'both' OR e.r->>'audience_condition' = _audience OR _audience = 'mixed')
      AND (d.id IS NULL OR d.audience_fit = 'both' OR d.audience_fit = _audience OR _audience = 'mixed')
      AND (nullif(e.r->>'social_network_condition','') IS NULL OR e.r->>'social_network_condition' = ANY(_networks))
  ), n AS (SELECT x.*, (row_number() OVER (ORDER BY ro, g) - 1)::int AS i, count(*) OVER ()::int AS total FROM x)
  SELECT i, t, CASE WHEN total <= 1 THEN 0 ELSE floor(i * (greatest(_duration,1) - 1)::numeric / (total - 1))::int END FROM n ORDER BY i
$$;

-- Promote due tasks (scheduled -> ready only)
CREATE OR REPLACE FUNCTION public.promote_ready_items() RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c int;
BEGIN
  PERFORM set_config('app.actor_type', 'scheduled_job', true);
  PERFORM set_config('app.recalc', 'on', true);
  UPDATE public.order_delivery_items SET status = 'ready' WHERE status = 'scheduled' AND scheduled_for <= now();
  GET DIAGNOSTICS c = ROW_COUNT;
  UPDATE public.orders o SET fulfillment_status = 'completed' WHERE fulfillment_status = 'active'
    AND NOT EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id AND i.status NOT IN ('delivered','verified','cancelled'))
    AND EXISTS (SELECT 1 FROM public.order_delivery_items i WHERE i.order_id = o.id);
  RETURN c;
END $$;

REVOKE ALL ON FUNCTION public.plan_order(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.generate_order_items(uuid), public.recalc_pending(uuid, uuid, boolean), public.publish_product_revision(uuid, jsonb), public.preview_schedule(int, jsonb, text, text[]), public.promote_ready_items() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.generate_order_items(uuid), public.recalc_pending(uuid, uuid, boolean), public.publish_product_revision(uuid, jsonb), public.preview_schedule(int, jsonb, text, text[]), public.promote_ready_items(), public.is_staff(uuid), public.is_owner(uuid), public.is_operator(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.plan_order(uuid, uuid) TO service_role;
