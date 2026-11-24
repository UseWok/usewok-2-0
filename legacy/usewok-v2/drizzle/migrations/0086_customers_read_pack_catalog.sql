GRANT SELECT ON public.products TO authenticated;
CREATE POLICY "Signed-in users read the catalog" ON public.products FOR SELECT TO authenticated USING (archived_at IS NULL);