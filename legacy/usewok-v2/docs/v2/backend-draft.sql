-- MANUAL LOCAL/STAGING REVIEW ONLY. Not an automatic migration.
-- Requires existing UseWok auth schema and public.has_role(uuid, app_role).
-- No payment, V1 subscription, notification, or customer table is changed.
BEGIN;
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
ALTER TABLE public.usewok_v2_admin_draft ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.usewok_v2_admin_draft FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE(payload,revision) ON public.usewok_v2_admin_draft TO authenticated;
CREATE POLICY "V2 draft admin read" ON public.usewok_v2_admin_draft FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "V2 draft admin update" ON public.usewok_v2_admin_draft FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
COMMIT;
-- The payload is a draft, not trusted checkout configuration. Before exposing any
-- public reader or publishing action, enforce full field validation server-side,
-- review plan mappings and add an atomic publish flow. No public read is granted.
