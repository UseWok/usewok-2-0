-- Roles: never stored on a profile table. (from 0003_create_admin_roles_events_settings.sql)
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can read their own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

-- V2 admin draft (from docs/v2/backend-draft.sql)
CREATE TABLE public.usewok_v2_admin_draft (
 id smallint PRIMARY KEY CHECK (id=1),
 revision bigint NOT NULL DEFAULT 0 CHECK (revision>=0),
 payload jsonb NOT NULL CHECK (
   jsonb_typeof(payload)='object' AND payload ?& ARRAY['plans','promotions','announcements']
   AND jsonb_typeof(payload->'plans')='object'
   AND jsonb_typeof(payload->'promotions')='array'
   AND jsonb_typeof(payload->'announcements')='array'
   AND octet_length(payload::text)<=2000000
 )
);
INSERT INTO public.usewok_v2_admin_draft(id,payload) VALUES (1,
 '{"plans":{"value":{"starter":{"monthly":89,"quarterly":189,"yearly":499},"pro":{"monthly":169,"quarterly":349,"yearly":999},"business":{"monthly":299,"quarterly":629,"yearly":1799}}},"promotions":[],"announcements":[]}'::jsonb);
REVOKE ALL ON public.usewok_v2_admin_draft FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE(payload,revision) ON public.usewok_v2_admin_draft TO authenticated;
GRANT ALL ON public.usewok_v2_admin_draft TO service_role;
ALTER TABLE public.usewok_v2_admin_draft ENABLE ROW LEVEL SECURITY;
CREATE POLICY "V2 draft admin read" ON public.usewok_v2_admin_draft FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "V2 draft admin update" ON public.usewok_v2_admin_draft FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Site contact form (server-only)
CREATE TABLE public.site_contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payload jsonb NOT NULL CHECK (octet_length(payload::text) <= 20000),
  email text NOT NULL CHECK (char_length(email) <= 320),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.site_contact_messages TO service_role;
ALTER TABLE public.site_contact_messages ENABLE ROW LEVEL SECURITY;

-- Invitation funnel events (server-only)
CREATE TABLE public.site_referral_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL CHECK (char_length(code) BETWEEN 1 AND 64),
  event text NOT NULL CHECK (event IN ('visit','signup','plan_view','checkout')),
  visitor text NOT NULL CHECK (char_length(visitor) BETWEEN 1 AND 64),
  plan text CHECK (char_length(plan) <= 40),
  lang text CHECK (char_length(lang) <= 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (code, event, visitor)
);
GRANT ALL ON public.site_referral_events TO service_role;
ALTER TABLE public.site_referral_events ENABLE ROW LEVEL SECURITY;