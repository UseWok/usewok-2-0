CREATE TABLE public.blog_search_exclusions (
 host text NOT NULL,
 path text NOT NULL,
 PRIMARY KEY(host,path)
);
GRANT SELECT ON public.blog_search_exclusions TO anon,authenticated;
GRANT ALL ON public.blog_search_exclusions TO service_role;
ALTER TABLE public.blog_search_exclusions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public excluded URL identities" ON public.blog_search_exclusions FOR SELECT TO anon,authenticated USING(true);
CREATE OR REPLACE FUNCTION public.article_editorial_signature(_post public.blog_posts) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT md5(jsonb_build_array(_post.slug,_post.publication_id,_post.title,_post.content,_post.intro,_post.excerpt,_post.cover_image_url,_post.cover_image_alt,_post.meta_title,_post.meta_description,_post.canonical_url,_post.og_image_url,_post.link_mode,_post.sponsored_domains)::text)
$$;
CREATE OR REPLACE FUNCTION public.sync_blog_search_exclusion() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sub text; host_value text; path_value text;
BEGIN
 IF TG_OP='DELETE' THEN
  SELECT subdomain INTO sub FROM public.publications WHERE id=OLD.publication_id AND active;
  host_value:=CASE WHEN sub IS NULL THEN 'usewok.com' ELSE sub||'.usewok.com' END;
  path_value:=CASE WHEN sub IS NULL THEN '/blog/' ELSE '/' END||OLD.slug;
  IF OLD.published_at IS NOT NULL THEN INSERT INTO public.blog_retired_urls(host,path) VALUES(host_value,path_value) ON CONFLICT DO NOTHING; END IF;
  RETURN OLD;
 END IF;
 SELECT subdomain INTO sub FROM public.publications WHERE id=NEW.publication_id AND active;
 host_value:=CASE WHEN sub IS NULL THEN 'usewok.com' ELSE sub||'.usewok.com' END;
 path_value:=CASE WHEN sub IS NULL THEN '/blog/' ELSE '/' END||NEW.slug;
 IF NEW.status<>'published' AND NEW.published_at IS NOT NULL THEN
  INSERT INTO public.blog_search_exclusions(host,path) VALUES(host_value,path_value) ON CONFLICT DO NOTHING;
 ELSE
  DELETE FROM public.blog_search_exclusions WHERE host=host_value AND path=path_value;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.sync_blog_search_exclusion() FROM PUBLIC;
CREATE TRIGGER blog_search_exclusion_sync AFTER INSERT OR UPDATE OR DELETE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.sync_blog_search_exclusion();
CREATE OR REPLACE FUNCTION public.admin_review_blog_article(_id uuid,_expected_updated_at timestamptz,_facts boolean,_links boolean,_visuals boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.blog_posts;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO p FROM public.blog_posts WHERE id=_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Article not found'; END IF;
 IF p.updated_at IS DISTINCT FROM _expected_updated_at THEN RAISE EXCEPTION 'Article changed; reload before reviewing' USING ERRCODE='40001'; END IF;
 IF NOT coalesce(_facts,false) OR NOT coalesce(_links,false) OR NOT coalesce(_visuals,false) THEN RAISE EXCEPTION 'Validate facts, links and visuals'; END IF;
 IF btrim(coalesce(p.content,''))='' OR btrim(p.title) ~* '^(sans[[:space:]]+titre|untitled([[:space:]]+article)?|article[[:space:]]+[0-9]+([[:space:]]*/[[:space:]]*[0-9]+)?|slot[[:space:]]+[0-9]+)[.!]?$' THEN RAISE EXCEPTION 'Article not ready for review' USING ERRCODE='22023'; END IF;
 INSERT INTO public.blog_editorial_reviews(post_id,reviewed_by,reviewed_at,reviewed_signature) VALUES(p.id,auth.uid(),now(),public.article_editorial_signature(p)) ON CONFLICT(post_id) DO UPDATE SET reviewed_by=EXCLUDED.reviewed_by,reviewed_at=EXCLUDED.reviewed_at,reviewed_signature=EXCLUDED.reviewed_signature;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(auth.uid(),'user','blog.editorial_review','blog_posts',p.id::text,jsonb_build_object('facts',true,'links',true,'visuals',true,'signature',public.article_editorial_signature(p)));
 RETURN jsonb_build_object('ok',true);
END $$;