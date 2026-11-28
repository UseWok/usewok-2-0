CREATE TABLE IF NOT EXISTS public.account_opportunities (
  order_id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  state text NOT NULL DEFAULT 'no_data',
  policy text,
  window_info jsonb,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.account_opportunities TO authenticated;
GRANT ALL ON public.account_opportunities TO service_role;
ALTER TABLE public.account_opportunities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads own opportunities" ON public.account_opportunities FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins read opportunities" ON public.account_opportunities FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX IF NOT EXISTS account_opportunities_user_idx ON public.account_opportunities(user_id);