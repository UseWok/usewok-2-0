ALTER TABLE public.blog_posts ADD COLUMN link_mode text NOT NULL DEFAULT 'dofollow' CHECK (link_mode IN ('dofollow','sponsored'));
COMMENT ON COLUMN public.blog_posts.link_mode IS 'Outbound public article link qualification; sponsored for compensated client promotion, dofollow for editorial. Does not control robots/indexing or reader imports.';
UPDATE public.blog_posts b SET link_mode='sponsored' WHERE EXISTS (SELECT 1 FROM public.publications p WHERE p.id=b.publication_id AND p.subdomain <> 'read') OR (b.publication_id IS NULL AND b.title NOT ILIKE '%usewok%' AND EXISTS (SELECT 1 FROM public.client_directory_listings l WHERE l.status='published' AND (b.content ILIKE '%'||l.domain||'%' OR b.intro ILIKE '%'||l.domain||'%' OR b.title ILIKE '%'||l.name||'%')));
CREATE OR REPLACE FUNCTION public.default_article_client_link_mode() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF NEW.publication_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.publications p WHERE p.id=NEW.publication_id AND p.subdomain <> 'read') THEN
    IF TG_OP='INSERT' OR NEW.publication_id IS DISTINCT FROM OLD.publication_id THEN NEW.link_mode := 'sponsored'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER blog_client_link_mode BEFORE INSERT OR UPDATE OF publication_id ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.default_article_client_link_mode();
REVOKE ALL ON FUNCTION public.default_article_client_link_mode() FROM PUBLIC;
GRANT SELECT ON public.blog_posts TO anon;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.blog_posts TO authenticated;
GRANT ALL ON public.blog_posts TO service_role;