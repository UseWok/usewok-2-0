CREATE OR REPLACE FUNCTION public.publish_agent_blog_article(_agent_key_id uuid, _slug text, _expected_updated_at timestamp with time zone, _published_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE p public.blog_posts; k public.agent_api_keys; destination public.publications;
BEGIN
 IF coalesce(auth.role(),'')<>'service_role' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO k FROM public.agent_api_keys WHERE id=_agent_key_id FOR SHARE;
 IF NOT FOUND OR k.revoked_at IS NOT NULL OR (k.expires_at IS NOT NULL AND k.expires_at<=now()) OR NOT (k.scopes && ARRAY['admin:blog:publish','blog:publish']) THEN RAISE EXCEPTION 'Blog publication permission required' USING ERRCODE='42501'; END IF;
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
END $function$;

DO $do$
DECLARE def text;
BEGIN
  SELECT pg_get_functiondef('public.guard_article_editorial()'::regprocedure) INTO def;
  def := replace(def, $q$'admin:blog:publish'=ANY(k.scopes)$q$, $q$k.scopes && ARRAY['admin:blog:publish','blog:publish']$q$);
  EXECUTE def;
END $do$;