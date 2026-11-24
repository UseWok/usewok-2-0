CREATE TABLE public.website_competitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_id uuid,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  url text CHECK (url IS NULL OR char_length(url) <= 300),
  domain text CHECK (domain IS NULL OR char_length(domain) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.website_competitors IS 'The single tracked competitor of one website (paid order, or the free workspace when order_id is null).';
CREATE UNIQUE INDEX website_competitors_one_per_website ON public.website_competitors (user_id, coalesce(order_id, '00000000-0000-0000-0000-000000000000'::uuid));

GRANT SELECT, DELETE ON public.website_competitors TO authenticated;
GRANT INSERT (user_id, order_id, name, url, domain) ON public.website_competitors TO authenticated;
GRANT UPDATE (name, url, domain, updated_at) ON public.website_competitors TO authenticated;
GRANT ALL ON public.website_competitors TO service_role;

ALTER TABLE public.website_competitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read their tracked competitor" ON public.website_competitors FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners set a tracked competitor" ON public.website_competitors FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND (order_id IS NULL OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.customer_id = auth.uid())));
CREATE POLICY "Owners replace their tracked competitor" ON public.website_competitors FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners remove their tracked competitor" ON public.website_competitors FOR DELETE TO authenticated USING (user_id = auth.uid());