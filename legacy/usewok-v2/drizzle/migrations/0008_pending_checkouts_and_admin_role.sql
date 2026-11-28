-- Pending checkout records: a visitor may pay BEFORE having an account.
CREATE TABLE public.pending_checkouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_ref TEXT NOT NULL UNIQUE,
  checkout_session_id TEXT NOT NULL UNIQUE,
  email TEXT,
  plan_id TEXT NOT NULL,
  mode TEXT,
  amount_total BIGINT,
  currency TEXT,
  environment TEXT NOT NULL DEFAULT 'sandbox',
  status TEXT NOT NULL DEFAULT 'pending',
  claimed_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  claimed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- No browser role may read or write this table: only edge functions (service role)
-- and the claim function touch it. Stripe remains the source of truth.
GRANT ALL ON public.pending_checkouts TO service_role;

ALTER TABLE public.pending_checkouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can read their claimed checkout"
ON public.pending_checkouts
FOR SELECT
TO authenticated
USING (claimed_by_user_id = auth.uid());

GRANT SELECT ON public.pending_checkouts TO authenticated;

CREATE INDEX pending_checkouts_session_idx ON public.pending_checkouts (checkout_session_id);

-- The intended administrator: role lives in the database, never in the frontend.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE email = 'antoinevalton954@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;