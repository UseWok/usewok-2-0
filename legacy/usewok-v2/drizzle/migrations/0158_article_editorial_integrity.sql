CREATE TABLE public.blog_editorial_reviews (
  post_id uuid PRIMARY KEY REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  production_instructions text NOT NULL DEFAULT '',
  reviewed_by uuid,
  reviewed_at timestamptz,
  reviewed_signature text
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blog_editorial_reviews TO authenticated;
GRANT ALL ON public.blog_editorial_reviews TO service_role;
ALTER TABLE public.blog_editorial_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage editorial reviews" ON public.blog_editorial_reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TABLE public.blog_retired_urls (
  host text NOT NULL,
  path text NOT NULL,
  retired_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(host,path)
);
GRANT SELECT ON public.blog_retired_urls TO anon, authenticated;
GRANT ALL ON public.blog_retired_urls TO service_role;
ALTER TABLE public.blog_retired_urls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Retired public URL identities readable" ON public.blog_retired_urls FOR SELECT TO anon,authenticated USING (true);
ALTER TABLE public.blog_posts ADD COLUMN content_updated_at timestamptz;
UPDATE public.blog_posts SET content_updated_at = coalesce(updated_at,published_at,created_at) WHERE content_updated_at IS NULL;
CREATE OR REPLACE FUNCTION public.article_editorial_signature(_post public.blog_posts) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$
 SELECT md5(jsonb_build_array(_post.title,_post.content,_post.intro,_post.excerpt,_post.cover_image_url,_post.cover_image_alt,_post.meta_title,_post.meta_description,_post.canonical_url,_post.link_mode,_post.sponsored_domains)::text)
$$;
REVOKE ALL ON FUNCTION public.article_editorial_signature(public.blog_posts) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.article_editorial_signature(public.blog_posts) TO service_role;
CREATE OR REPLACE FUNCTION public.guard_article_editorial() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE signature text; public_changed boolean; is_read boolean;
BEGIN
 SELECT subdomain='read' INTO is_read FROM public.publications WHERE id=NEW.publication_id;
 IF NEW.publication_id IS NOT NULL AND NOT coalesce(is_read,false) OR cardinality(NEW.sponsored_domains)>0 THEN NEW.link_mode := 'sponsored'; END IF;
 public_changed := TG_OP='INSERT';
 IF TG_OP='UPDATE' THEN public_changed := public.article_editorial_signature(NEW) IS DISTINCT FROM public.article_editorial_signature(OLD); END IF;
 IF public_changed THEN NEW.content_updated_at := now(); END IF;
 IF NEW.status='published' AND NOT coalesce(is_read,false) AND (TG_OP='INSERT' OR public_changed OR OLD.status IS DISTINCT FROM NEW.status) THEN
  IF btrim(NEW.title) ~* '^(sans[[:space:]]+titre|untitled([[:space:]]+article)?|article[[:space:]]+[0-9]+([[:space:]]*/[[:space:]]*[0-9]+)?|slot[[:space:]]+[0-9]+)[.!]?$' THEN RAISE EXCEPTION 'placeholder_title' USING ERRCODE='22023'; END IF;
  IF btrim(coalesce(NEW.content,''))='' THEN RAISE EXCEPTION 'empty_article_body' USING ERRCODE='22023'; END IF;
  IF regexp_replace(coalesce(NEW.title,'')||E'\n'||coalesce(NEW.content,'')||E'\n'||coalesce(NEW.intro,'')||E'\n'||coalesce(NEW.excerpt,''),'<[^>]*>|[*_]','','g') ~* '(slot[[:space:]]+[0-9]+|SEO title[[:space:]]*:|Meta description[[:space:]]*:|Internal SEO/GEO metadata|Ready-to-publish article body starts)' THEN RAISE EXCEPTION 'internal_production_text' USING ERRCODE='22023'; END IF;
  SELECT reviewed_signature INTO signature FROM public.blog_editorial_reviews WHERE post_id=NEW.id AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL;
  IF signature IS DISTINCT FROM public.article_editorial_signature(NEW) THEN RAISE EXCEPTION 'editor_review_required: save as draft and validate facts, links and visuals' USING ERRCODE='22023'; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_article_editorial() FROM PUBLIC;
CREATE TRIGGER zz_blog_editorial_guard BEFORE INSERT OR UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.guard_article_editorial();
CREATE TRIGGER blog_posts_editorial_audit AFTER INSERT OR UPDATE OR DELETE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.audit_row();
CREATE OR REPLACE FUNCTION public.admin_review_blog_article(_id uuid,_expected_updated_at timestamptz,_facts boolean,_links boolean,_visuals boolean) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.blog_posts;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO p FROM public.blog_posts WHERE id=_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Article not found'; END IF;
 IF p.updated_at IS DISTINCT FROM _expected_updated_at THEN RAISE EXCEPTION 'Article changed; reload before reviewing' USING ERRCODE='40001'; END IF;
 IF NOT coalesce(_facts,false) OR NOT coalesce(_links,false) OR NOT coalesce(_visuals,false) THEN RAISE EXCEPTION 'Validate facts, links and visuals'; END IF;
 INSERT INTO public.blog_editorial_reviews(post_id,reviewed_by,reviewed_at,reviewed_signature) VALUES(p.id,auth.uid(),now(),public.article_editorial_signature(p)) ON CONFLICT(post_id) DO UPDATE SET reviewed_by=EXCLUDED.reviewed_by,reviewed_at=EXCLUDED.reviewed_at,reviewed_signature=EXCLUDED.reviewed_signature;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,after_data) VALUES(auth.uid(),'user','blog.editorial_review','blog_posts',p.id::text,jsonb_build_object('facts',true,'links',true,'visuals',true,'signature',public.article_editorial_signature(p)));
 RETURN jsonb_build_object('ok',true);
END $$;
REVOKE ALL ON FUNCTION public.admin_review_blog_article(uuid,timestamptz,boolean,boolean,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_review_blog_article(uuid,timestamptz,boolean,boolean,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.admin_retire_empty_blog_article(_id uuid,_expected_slug text,_expected_updated_at timestamptz) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.blog_posts; target text; r record;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO p FROM public.blog_posts WHERE id=_id FOR UPDATE;
 IF NOT FOUND OR p.slug IS DISTINCT FROM _expected_slug OR p.updated_at IS DISTINCT FROM _expected_updated_at THEN RAISE EXCEPTION 'Article changed; exact cleanup approval required' USING ERRCODE='40001'; END IF;
 IF btrim(coalesce(p.content,''))<>'' OR p.publication_id IS NOT NULL THEN RAISE EXCEPTION 'Only verified empty main-host articles may be retired'; END IF;
 target := 'https://usewok.com/blog/'||p.slug;
 INSERT INTO public.blog_retired_urls(host,path) VALUES('usewok.com','/blog/'||p.slug) ON CONFLICT DO NOTHING;
 FOR r IN SELECT from_host,from_path FROM public.blog_redirects WHERE to_url=target LOOP
  INSERT INTO public.blog_retired_urls(host,path) VALUES(r.from_host,r.from_path) ON CONFLICT DO NOTHING;
 END LOOP;
 DELETE FROM public.blog_redirects WHERE to_url=target OR (from_host='usewok.com' AND from_path='/blog/'||p.slug);
 DELETE FROM public.blog_posts WHERE id=p.id;
 INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'user','blog.retire_empty_article','blog_posts',p.id::text,to_jsonb(p),jsonb_build_object('retired_url',target));
 RETURN jsonb_build_object('ok',true,'retired_url',target);
END $$;
REVOKE ALL ON FUNCTION public.admin_retire_empty_blog_article(uuid,text,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_retire_empty_blog_article(uuid,text,timestamptz) TO authenticated;