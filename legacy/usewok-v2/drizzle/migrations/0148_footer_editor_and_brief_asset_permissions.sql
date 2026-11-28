CREATE OR REPLACE FUNCTION public.can_edit_brief_assets(_order text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS (SELECT 1 FROM public.orders o WHERE o.id::text=_order AND o.customer_id=auth.uid() AND o.status='paid' AND o.archived_at IS NULL AND o.brief_locked_at IS NULL AND NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id=o.customer_id AND p.deletion_scheduled_for IS NOT NULL)) $$;
CREATE OR REPLACE FUNCTION public.get_site_footer() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT value FROM public.admin_settings WHERE key='site_footer' $$;
REVOKE ALL ON FUNCTION public.get_site_footer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_site_footer() TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.admin_save_site_footer(_columns jsonb,_revision integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE old_value jsonb; new_value jsonb; col jsonb; link jsonb; target text;
BEGIN
IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
IF _columns IS NULL OR jsonb_typeof(_columns)<>'array' THEN RAISE EXCEPTION 'Invalid columns'; END IF;
IF jsonb_array_length(_columns)<1 OR jsonb_array_length(_columns)>8 THEN RAISE EXCEPTION 'Use 1 to 8 columns'; END IF;
IF octet_length(_columns::text)>30000 THEN RAISE EXCEPTION 'Footer too large'; END IF;
FOR col IN SELECT value FROM jsonb_array_elements(_columns) LOOP
IF jsonb_typeof(col)<>'object' OR coalesce(length(trim(col->>'title')),0) NOT BETWEEN 1 AND 60 OR jsonb_typeof(col->'links') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Invalid column'; END IF;
IF jsonb_array_length(col->'links')>20 THEN RAISE EXCEPTION 'Too many links'; END IF;
FOR link IN SELECT value FROM jsonb_array_elements(col->'links') LOOP
IF jsonb_typeof(link)<>'array' OR jsonb_array_length(link)<>2 OR jsonb_typeof(link->0)<>'string' OR jsonb_typeof(link->1)<>'string' OR coalesce(length(trim(link->>0)),0) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Invalid link label'; END IF;
target:=link->>1;
IF length(target)>1000 OR target~'[[:space:]]' OR position(chr(92) in target)>0 OR NOT (target~'^/[^/]' OR target='/' OR target~'^https?://[^/[:space:]]+' OR target~'^mailto:[^@[:space:]]+@[^[:space:]]+' OR target~'^#[A-Za-z0-9_-]+$') THEN RAISE EXCEPTION 'Invalid link URL'; END IF;
END LOOP; END LOOP;
PERFORM pg_advisory_xact_lock(hashtext('site_footer'));
SELECT value INTO old_value FROM public.admin_settings WHERE key='site_footer' FOR UPDATE;
IF coalesce((old_value->>'revision')::integer,0)<>_revision THEN RAISE EXCEPTION 'Footer changed. Reload before saving'; END IF;
new_value:=jsonb_build_object('columns',_columns,'revision',_revision+1);
INSERT INTO public.admin_settings(key,value,updated_at) VALUES('site_footer',new_value,now()) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at;
INSERT INTO public.audit_logs(actor_id,actor_type,action,entity_type,entity_id,before_data,after_data) VALUES(auth.uid(),'user','footer.save','site_footer','site_footer',old_value,new_value);
RETURN new_value;
END $$;
REVOKE ALL ON FUNCTION public.admin_save_site_footer(jsonb,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_save_site_footer(jsonb,integer) TO authenticated,service_role;