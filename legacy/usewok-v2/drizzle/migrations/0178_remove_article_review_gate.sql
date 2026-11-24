CREATE OR REPLACE FUNCTION public.guard_article_editorial() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE public_changed boolean; is_read boolean; incident_restore boolean:=false;
BEGIN
 SELECT subdomain='read' INTO is_read FROM public.publications WHERE id=NEW.publication_id;
 IF NEW.publication_id IS NOT NULL AND NOT coalesce(is_read,false) OR cardinality(NEW.sponsored_domains)>0 THEN NEW.link_mode := 'sponsored'; END IF;
 public_changed := TG_OP='INSERT';
 IF TG_OP='UPDATE' THEN
  public_changed := public.article_editorial_signature(NEW) IS DISTINCT FROM public.article_editorial_signature(OLD);
  incident_restore := public.main_blog_incident_restore(OLD,NEW);
 END IF;
 IF public_changed AND NOT incident_restore THEN NEW.content_updated_at := now(); END IF;
 IF incident_restore THEN NEW.content_updated_at := OLD.content_updated_at; END IF;
 -- Publishing has no review or content gate; the unique slug is the only block.
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_article_editorial() FROM PUBLIC;
DROP FUNCTION IF EXISTS public.admin_review_blog_article(uuid, timestamptz, boolean, boolean, boolean);