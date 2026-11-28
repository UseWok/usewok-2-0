-- Blog images are rendered through long-lived signed URLs, so no public row reads are needed.
DROP POLICY IF EXISTS "Media is publicly readable" ON public.blog_media;
REVOKE SELECT ON public.blog_media FROM anon;

CREATE POLICY "Admins read media"
ON public.blog_media FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Blog media is readable" ON storage.objects;

CREATE POLICY "Admins read blog media objects"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'blog-media' AND public.has_role(auth.uid(), 'admin'));