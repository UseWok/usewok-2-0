ALTER TABLE public.blog_editorial_reviews ADD COLUMN reviewed_agent_key_id uuid REFERENCES public.agent_api_keys(id);
COMMENT ON COLUMN public.blog_editorial_reviews.reviewed_agent_key_id IS 'Trusted explicit publisher attestation, separate from human reviewed_by; never assigned by draft creation.';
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
   SELECT r.reviewed_signature INTO signature FROM public.blog_editorial_reviews r WHERE r.post_id=NEW.id AND r.reviewed_at IS NOT NULL AND (r.reviewed_by IS NOT NULL OR EXISTS(SELECT 1 FROM public.agent_api_keys k WHERE k.id=r.reviewed_agent_key_id AND 'admin:blog:publish'=ANY(k.scopes) AND k.revoked_at IS NULL AND (k.expires_at IS NULL OR k.expires_at>now())));
   IF signature IS DISTINCT FROM public.article_editorial_signature(NEW) THEN RAISE EXCEPTION 'editor_review_required: save as draft and validate facts, links and visuals' USING ERRCODE='22023'; END IF;
  END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_article_editorial() FROM PUBLIC;
CREATE OR REPLACE FUNCTION public.publish_agent_blog_article(_agent_key_id uuid,_slug text,_expected_updated_at timestamptz,_published_at timestamptz DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.blog_posts; k public.agent_api_keys; destination public.publications;
BEGIN
 IF coalesce(auth.role(),'')<>'service_role' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO k FROM public.agent_api_keys WHERE id=_agent_key_id FOR SHARE;
 IF NOT FOUND OR k.revoked_at IS NOT NULL OR (k.expires_at IS NOT NULL AND k.expires_at<=now()) OR NOT ('admin:blog:publish'=ANY(k.scopes)) THEN RAISE EXCEPTION 'Blog publication permission required' USING ERRCODE='42501'; END IF;
 SELECT * INTO p FROM public.blog_posts WHERE slug=_slug FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Article not found' USING ERRCODE='P0002'; END IF;
 IF p.updated_at IS DISTINCT FROM _expected_updated_at THEN RAISE EXCEPTION 'Article changed; reload before publishing' USING ERRCODE='40001'; END IF;
 IF p.publication_id IS NOT NULL THEN
  SELECT * INTO destination FROM public.publications WHERE id=p.publication_id;
  IF NOT FOUND OR NOT destination.active OR NOT destination.domain_verified OR destination.subdomain='read' THEN RAISE EXCEPTION 'Publication inactive or unverified' USING ERRCODE='22023'; END IF;
 END IF;
 IF p.status='published' THEN RETURN jsonb_build_object('post',to_jsonb(p),'duplicate',true); END IF;
 IF p.status<>'draft' THEN RAISE EXCEPTION 'Only saved drafts may be published' USING ERRCODE='22023'; END IF;
 INSERT INTO public.blog_editorial_reviews(post_id,reviewed_at,reviewed_signature,reviewed_agent_key_id) VALUES(p.id,now(),public.article_editorial_signature(p),k.id) ON CONFLICT(post_id) DO UPDATE SET reviewed_by=NULL,reviewed_at=EXCLUDED.reviewed_at,reviewed_signature=EXCLUDED.reviewed_signature,reviewed_agent_key_id=EXCLUDED.reviewed_agent_key_id;
 UPDATE public.blog_posts SET status='published',published_at=coalesce(_published_at,p.published_at,now()),updated_at=now() WHERE id=p.id RETURNING * INTO p;
 INSERT INTO public.audit_logs(actor_type,action,entity_type,entity_id,after_data) VALUES('ai_agent','agent.blog.explicit_publish','blog_post',p.id::text,jsonb_build_object('agent_key_id',k.id,'agent_name',k.name,'signature',public.article_editorial_signature(p),'publication_id',p.publication_id));
 RETURN jsonb_build_object('post',to_jsonb(p),'duplicate',false);
END $$;
REVOKE ALL ON FUNCTION public.publish_agent_blog_article(uuid,text,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.publish_agent_blog_article(uuid,text,timestamptz,timestamptz) TO service_role;