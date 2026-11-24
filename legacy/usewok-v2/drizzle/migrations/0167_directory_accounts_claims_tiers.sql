ALTER TABLE public.client_directory_jobs ADD COLUMN IF NOT EXISTS owner_user_id uuid, ADD COLUMN IF NOT EXISTS submission jsonb;
ALTER TABLE public.client_directory_listings ADD COLUMN IF NOT EXISTS owner_user_id uuid, ADD COLUMN IF NOT EXISTS claimed_at timestamptz, ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS backlinks integer NOT NULL DEFAULT 1, ADD COLUMN IF NOT EXISTS extra_links jsonb NOT NULL DEFAULT '[]'::jsonb, ADD COLUMN IF NOT EXISTS claim_emailed_at timestamptz;
CREATE INDEX IF NOT EXISTS directory_jobs_owner ON public.client_directory_jobs(owner_user_id);
CREATE INDEX IF NOT EXISTS directory_listings_owner ON public.client_directory_listings(owner_user_id);

CREATE OR REPLACE FUNCTION public.my_directory()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _email text := lower(coalesce(auth.jwt()->>'email',''));
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  RETURN jsonb_build_object(
    'listings', coalesce((SELECT jsonb_agg(jsonb_build_object('id',l.id,'slug',l.slug,'name',l.name,'domain',l.domain,'tier',l.tier,'verified',l.verified,'backlinks',l.backlinks,'claimed',l.owner_user_id = _uid,'published_at',l.published_at) ORDER BY l.published_at DESC)
      FROM public.client_directory_listings l
      WHERE l.status='published' AND (l.owner_user_id = _uid OR (l.owner_user_id IS NULL AND EXISTS (
        SELECT 1 FROM public.client_directory_jobs j LEFT JOIN public.orders o ON o.id=j.order_id
        WHERE j.listing_id=l.id AND (j.owner_user_id=_uid OR (_email<>'' AND lower(j.contact_email)=_email) OR o.customer_id=_uid))))), '[]'::jsonb),
    'pending', coalesce((SELECT jsonb_agg(jsonb_build_object('id',j.id,'website_url',j.website_url,'name',j.company_name,'tier',j.tier,'status',j.status,'available_at',j.available_at) ORDER BY j.created_at DESC)
      FROM public.client_directory_jobs j WHERE j.owner_user_id=_uid AND j.status NOT IN ('published')), '[]'::jsonb),
    'pack_included', EXISTS (SELECT 1 FROM public.orders o WHERE o.customer_id=_uid AND o.status='paid' AND o.archived_at IS NULL)
  );
END $$;

CREATE OR REPLACE FUNCTION public.claim_directory_listing(_listing_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _email text := lower(coalesce(auth.jwt()->>'email','')); _ok boolean;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  SELECT EXISTS (SELECT 1 FROM public.client_directory_jobs j LEFT JOIN public.orders o ON o.id=j.order_id
    WHERE j.listing_id=_listing_id AND (j.owner_user_id=_uid OR (_email<>'' AND lower(j.contact_email)=_email) OR o.customer_id=_uid)) INTO _ok;
  IF NOT _ok THEN RETURN jsonb_build_object('claimed',false,'error','Sign in with the email used for your UseWok workspace to claim this listing.'); END IF;
  UPDATE public.client_directory_listings SET owner_user_id=_uid, claimed_at=now(), updated_at=now()
    WHERE id=_listing_id AND (owner_user_id IS NULL OR owner_user_id=_uid);
  IF NOT FOUND THEN RETURN jsonb_build_object('claimed',false,'error','This listing is already claimed.'); END IF;
  RETURN jsonb_build_object('claimed',true);
END $$;

REVOKE ALL ON FUNCTION public.my_directory() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_directory_listing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_directory() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_directory_listing(uuid) TO authenticated;