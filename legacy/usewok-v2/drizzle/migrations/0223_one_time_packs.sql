CREATE TABLE public.one_time_packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('scan_once','usewok_article','founder_boost')),
  environment text NOT NULL DEFAULT 'sandbox',
  payment_intent text NOT NULL UNIQUE,
  amount_cents integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'paid' CHECK (status IN ('paid','submitted','writing','scheduled','scanning','done','failed')),
  brief text,
  submitted_at timestamptz,
  article_id uuid,
  article_url text,
  post_text text,
  post_due_at timestamptz,
  post_url text,
  error text,
  attempts integer NOT NULL DEFAULT 0,
  emailed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX one_time_packs_user_idx ON public.one_time_packs(user_id, created_at DESC);
CREATE INDEX one_time_packs_due_idx ON public.one_time_packs(status, post_due_at);
GRANT SELECT ON public.one_time_packs TO authenticated;
GRANT ALL ON public.one_time_packs TO service_role;
ALTER TABLE public.one_time_packs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their one-time packs" ON public.one_time_packs FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Admins read all one-time packs" ON public.one_time_packs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));