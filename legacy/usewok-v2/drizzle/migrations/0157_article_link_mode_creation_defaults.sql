ALTER TABLE public.blog_posts ALTER COLUMN link_mode SET DEFAULT NULL;
CREATE OR REPLACE FUNCTION public.default_article_client_link_mode() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE domains text[];
BEGIN
  IF TG_OP='INSERT' AND NEW.link_mode IS NULL THEN
    IF NEW.publication_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.publications p WHERE p.id=NEW.publication_id AND p.subdomain <> 'read') THEN
      NEW.link_mode := 'sponsored';
    ELSIF NEW.publication_id IS NULL AND NEW.title NOT ILIKE '%usewok%' THEN
      SELECT array_agg(DISTINCT lower(l.domain)) INTO domains FROM public.client_directory_listings l WHERE l.status='published' AND (NEW.content ILIKE '%'||l.domain||'%' OR NEW.intro ILIKE '%'||l.domain||'%');
      NEW.link_mode := CASE WHEN cardinality(domains)>0 THEN 'sponsored' ELSE 'dofollow' END;
      IF cardinality(NEW.sponsored_domains)=0 AND cardinality(domains)>0 THEN NEW.sponsored_domains := domains; END IF;
    ELSE NEW.link_mode := 'dofollow'; END IF;
  ELSIF TG_OP='UPDATE' AND NEW.publication_id IS DISTINCT FROM OLD.publication_id AND NEW.publication_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.publications p WHERE p.id=NEW.publication_id AND p.subdomain <> 'read') THEN
    NEW.link_mode := 'sponsored';
  END IF;
  RETURN NEW;
END $$;