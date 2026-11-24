CREATE TABLE public.brand_studio_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE, free_website_id uuid REFERENCES public.free_websites(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('article','post','suggestion')), title text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','suggested','ignored','generating','ready','error','published','scheduled')),
 body text NOT NULL DEFAULT '', settings jsonb NOT NULL DEFAULT '{}', seo jsonb NOT NULL DEFAULT '{}', versions jsonb NOT NULL DEFAULT '[]',
 request_id uuid, revision integer NOT NULL DEFAULT 0, error_message text, public_url text, published_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), CHECK(order_id IS NULL OR free_website_id IS NULL)
);
GRANT SELECT ON public.brand_studio_items TO authenticated;
GRANT ALL ON public.brand_studio_items TO service_role;
ALTER TABLE public.brand_studio_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY studio_owned_read ON public.brand_studio_items FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE INDEX studio_owner_scope ON public.brand_studio_items(user_id,order_id,free_website_id,created_at DESC);
CREATE TABLE public.brand_studio_suggestion_batches (
 scope_key text PRIMARY KEY,user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 state text NOT NULL DEFAULT 'generating',error_message text,created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.brand_studio_suggestion_batches TO authenticated;
GRANT ALL ON public.brand_studio_suggestion_batches TO service_role;
ALTER TABLE public.brand_studio_suggestion_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY studio_batch_owned_read ON public.brand_studio_suggestion_batches FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.brand_studio_blogs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE, free_website_id uuid REFERENCES public.free_websites(id) ON DELETE CASCADE,
 scope_key text NOT NULL UNIQUE, subdomain text NOT NULL UNIQUE, configuration_status text NOT NULL DEFAULT 'configuration_required',
 created_at timestamptz NOT NULL DEFAULT now(), CHECK(order_id IS NULL OR free_website_id IS NULL)
);
GRANT SELECT ON public.brand_studio_blogs TO authenticated;
GRANT ALL ON public.brand_studio_blogs TO service_role;
ALTER TABLE public.brand_studio_blogs ENABLE ROW LEVEL SECURITY;
CREATE POLICY studio_blog_owned_read ON public.brand_studio_blogs FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.brand_studio_configuration (name text PRIMARY KEY, activated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.brand_studio_configuration TO service_role;
ALTER TABLE public.brand_studio_configuration ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.brand_studio_activated_at() RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE activated timestamptz;
BEGIN
 INSERT INTO public.brand_studio_configuration(name) VALUES('suggestions') ON CONFLICT(name) DO NOTHING;
 SELECT activated_at INTO activated FROM public.brand_studio_configuration WHERE name='suggestions'; RETURN activated;
END; $$;
REVOKE ALL ON FUNCTION public.brand_studio_activated_at() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.brand_studio_activated_at() TO service_role;
CREATE OR REPLACE FUNCTION public.brand_studio_claim(_item uuid,_user uuid,_request uuid,_revision integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item public.brand_studio_items;
BEGIN
 SELECT * INTO item FROM public.brand_studio_items WHERE id=_item AND user_id=_user FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Item not found'; END IF;
 IF item.request_id=_request THEN RETURN jsonb_build_object('claimed',false,'item',to_jsonb(item)); END IF;
 IF item.status='generating' THEN RETURN jsonb_build_object('claimed',false,'item',to_jsonb(item)); END IF;
 IF item.revision<>_revision THEN RAISE EXCEPTION 'Draft changed; reload before generating'; END IF;
 IF item.kind='suggestion' THEN RAISE EXCEPTION 'Open the article form first'; END IF;
 UPDATE public.brand_studio_items SET status='generating',request_id=_request,error_message=NULL,updated_at=now() WHERE id=_item RETURNING * INTO item;
 RETURN jsonb_build_object('claimed',true,'item',to_jsonb(item));
END; $$;
REVOKE ALL ON FUNCTION public.brand_studio_claim(uuid,uuid,uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.brand_studio_claim(uuid,uuid,uuid,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.brand_studio_finish(_item uuid,_user uuid,_request uuid,_body text,_seo jsonb,_error text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item public.brand_studio_items;
BEGIN
 SELECT * INTO item FROM public.brand_studio_items WHERE id=_item AND user_id=_user FOR UPDATE;
 IF NOT FOUND OR item.request_id IS DISTINCT FROM _request OR item.status<>'generating' THEN RAISE EXCEPTION 'Generation is no longer active'; END IF;
 IF _error IS NOT NULL THEN UPDATE public.brand_studio_items SET status='error',error_message=left(_error,1000),updated_at=now() WHERE id=_item RETURNING * INTO item;
 ELSE
  IF length(trim(coalesce(_body,'')))=0 THEN RAISE EXCEPTION 'Empty article'; END IF;
  UPDATE public.brand_studio_items SET versions=CASE WHEN length(body)>0 THEN versions || jsonb_build_array(jsonb_build_object('body',body,'seo',seo,'revision',revision,'saved_at',updated_at)) ELSE versions END,
  body=_body,seo=_seo,status='ready',revision=revision+1,error_message=NULL,updated_at=now() WHERE id=_item RETURNING * INTO item;
 END IF;
 RETURN to_jsonb(item);
END; $$;
REVOKE ALL ON FUNCTION public.brand_studio_finish(uuid,uuid,uuid,text,jsonb,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.brand_studio_finish(uuid,uuid,uuid,text,jsonb,text) TO service_role;