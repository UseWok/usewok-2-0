DROP POLICY IF EXISTS "Signed-in read channels" ON public.social_channels;
CREATE POLICY "Signed-in read active channels" ON public.social_channels FOR SELECT TO authenticated USING (active = true);