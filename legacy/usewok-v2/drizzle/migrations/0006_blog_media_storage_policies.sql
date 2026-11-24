CREATE POLICY "Blog media is readable"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'blog-media');

CREATE POLICY "Admins upload blog media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'blog-media' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update blog media"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'blog-media' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete blog media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'blog-media' AND public.has_role(auth.uid(), 'admin'));