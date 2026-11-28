CREATE OR REPLACE FUNCTION public.main_blog_incident_restore(_old public.blog_posts, _new public.blog_posts) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT auth.uid() IS NULL AND coalesce(auth.role(),'') NOT IN ('anon','authenticated')
 AND _old.status='draft' AND _old.publication_id IS NOT NULL
 AND _new.status='published' AND _new.publication_id IS NULL
 AND _new.canonical_url='https://usewok.com/blog/'||_old.slug
 AND _new.link_mode='sponsored'
 AND (to_jsonb(_new)-ARRAY['status','publication_id','canonical_url','updated_at','content_updated_at'])=(to_jsonb(_old)-ARRAY['status','publication_id','canonical_url','updated_at','content_updated_at'])
 AND EXISTS(SELECT 1 FROM public.publications p WHERE p.id=_old.publication_id AND p.subdomain<>'read' AND NOT p.active)
 AND EXISTS(SELECT 1 FROM public.audit_logs a WHERE a.entity_type='blog_posts' AND a.entity_id=_old.id::text
 AND a.created_at='2026-11-02T10:41:08.632232+00:00' AND a.actor_type='system'
 AND a.before_data->>'status'='published' AND a.after_data->>'status'='draft'
 AND (a.before_data-'status')=(a.after_data-'status') AND a.after_data=to_jsonb(_old));
$$;
REVOKE ALL ON FUNCTION public.main_blog_incident_restore(public.blog_posts,public.blog_posts) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.main_blog_incident_restore(public.blog_posts,public.blog_posts) TO service_role;
COMMENT ON FUNCTION public.main_blog_incident_restore(public.blog_posts,public.blog_posts) IS 'Finite server-only audit-proven restoration of unchanged articles withdrawn in the 2026-11-02 domain incident; never a human review or general publishing exemption.';
CREATE OR REPLACE FUNCTION public.guard_article_editorial() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE signature text; public_changed boolean; is_read boolean; incident_restore boolean:=false;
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
 IF NEW.status='published' AND NOT coalesce(is_read,false) AND (TG_OP='INSERT' OR public_changed OR OLD.status IS DISTINCT FROM NEW.status) THEN
  IF btrim(NEW.title) ~* '^(sans[[:space:]]+titre|untitled([[:space:]]+article)?|article[[:space:]]+[0-9]+([[:space:]]*/[[:space:]]*[0-9]+)?|slot[[:space:]]+[0-9]+)[.!]?$' THEN RAISE EXCEPTION 'placeholder_title' USING ERRCODE='22023'; END IF;
  IF btrim(coalesce(NEW.content,''))='' THEN RAISE EXCEPTION 'empty_article_body' USING ERRCODE='22023'; END IF;
  IF regexp_replace(coalesce(NEW.title,'')||E'\n'||coalesce(NEW.content,'')||E'\n'||coalesce(NEW.intro,'')||E'\n'||coalesce(NEW.excerpt,''),'<[^>]*>|[*_]','','g') ~* '(slot[[:space:]]+[0-9]+|SEO title[[:space:]]*:|Meta description[[:space:]]*:|Internal SEO/GEO metadata|Ready-to-publish article body starts)' THEN RAISE EXCEPTION 'internal_production_text' USING ERRCODE='22023'; END IF;
  IF NOT incident_restore THEN
   SELECT reviewed_signature INTO signature FROM public.blog_editorial_reviews WHERE post_id=NEW.id AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL;
   IF signature IS DISTINCT FROM public.article_editorial_signature(NEW) THEN RAISE EXCEPTION 'editor_review_required: save as draft and validate facts, links and visuals' USING ERRCODE='22023'; END IF;
  END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_article_editorial() FROM PUBLIC;