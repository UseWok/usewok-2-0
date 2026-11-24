ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_source text NOT NULL DEFAULT 'stripe',
  ADD COLUMN IF NOT EXISTS admin_note text,
  ADD COLUMN IF NOT EXISTS payment_changed_by uuid,
  ADD COLUMN IF NOT EXISTS payment_changed_at timestamptz;

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_payment_source_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_payment_source_check
  CHECK (payment_source IN ('stripe','paid_manually','complimentary','external_payment'));

CREATE OR REPLACE FUNCTION public.admin_override_payment(_order_id uuid, _source text, _note text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE o record;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'Administrator access required'; END IF;
  IF _source NOT IN ('paid_manually','complimentary','external_payment') THEN RAISE EXCEPTION 'Invalid payment source'; END IF;
  IF coalesce(trim(_note), '') = '' THEN RAISE EXCEPTION 'An admin note is required'; END IF;
  SELECT * INTO o FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unknown order'; END IF;
  IF o.status = 'paid' AND o.payment_source = 'stripe' THEN RAISE EXCEPTION 'This order was already paid through Stripe'; END IF;
  UPDATE public.orders SET status = 'paid', payment_source = _source, admin_note = left(_note, 2000),
    payment_changed_by = auth.uid(), payment_changed_at = now(),
    purchased_at = coalesce(purchased_at, now()), starts_at = coalesce(starts_at, now())
  WHERE id = _order_id;
  INSERT INTO public.audit_logs(actor_id, actor_type, action, entity_type, entity_id, before_data, after_data)
  VALUES (auth.uid(), 'admin', 'manual_payment_override', 'orders', _order_id::text,
    jsonb_build_object('status', o.status, 'payment_source', o.payment_source),
    jsonb_build_object('status', 'paid', 'payment_source', _source, 'admin_note', _note));
  RETURN _source;
END $$;
REVOKE ALL ON FUNCTION public.admin_override_payment(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_override_payment(uuid, text, text) TO authenticated;

DROP TRIGGER IF EXISTS deliverables_audit ON public.deliverables;
CREATE TRIGGER deliverables_audit AFTER INSERT OR UPDATE OR DELETE ON public.deliverables
  FOR EACH ROW EXECUTE FUNCTION public.audit_row();