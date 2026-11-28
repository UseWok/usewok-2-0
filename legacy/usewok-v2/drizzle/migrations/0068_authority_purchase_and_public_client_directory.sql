ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS subscription_cycle boolean NOT NULL DEFAULT false;
DROP INDEX IF EXISTS public.orders_one_upgrade_per_parent;
CREATE UNIQUE INDEX orders_one_upgrade_per_parent ON public.orders(parent_order_id) WHERE parent_order_id IS NOT NULL AND status='paid' AND NOT subscription_cycle AND stripe_subscription_id IS NULL;
CREATE UNIQUE INDEX orders_subscription_period_once ON public.orders(stripe_subscription_id,starts_at) WHERE stripe_subscription_id IS NOT NULL AND status='paid';
CREATE TABLE public.authority_purchase_attempts(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL,workspace_id uuid NOT NULL REFERENCES public.orders(id),environment text NOT NULL,request_key uuid NOT NULL,status text NOT NULL DEFAULT 'pending',stripe_subscription_id text,stripe_session_id text,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(user_id,environment,request_key));
GRANT ALL ON public.authority_purchase_attempts TO service_role;
ALTER TABLE public.authority_purchase_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY authority_attempts_server ON public.authority_purchase_attempts FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE OR REPLACE FUNCTION public.reserve_authority_purchase(_user_id uuid,_workspace_id uuid,_environment text,_request_key uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE a public.authority_purchase_attempts; BEGIN
IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
IF _environment NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'Invalid environment'; END IF;
PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text||':'||_environment,0));
IF NOT EXISTS(SELECT 1 FROM public.orders WHERE id=_workspace_id AND customer_id=_user_id AND status='paid' AND archived_at IS NULL AND environment=_environment) THEN RAISE EXCEPTION 'Unknown owned workspace' USING ERRCODE='42501'; END IF;
SELECT * INTO a FROM public.authority_purchase_attempts WHERE user_id=_user_id AND environment=_environment AND (request_key=_request_key OR status IN ('pending','processing')) ORDER BY created_at DESC LIMIT 1;
IF NOT FOUND THEN INSERT INTO public.authority_purchase_attempts(user_id,workspace_id,environment,request_key) VALUES(_user_id,_workspace_id,_environment,_request_key) RETURNING * INTO a; END IF;
IF a.workspace_id<>_workspace_id THEN RAISE EXCEPTION 'Another workspace purchase is pending'; END IF;
RETURN to_jsonb(a); END $$;
REVOKE ALL ON FUNCTION public.reserve_authority_purchase(uuid,uuid,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_authority_purchase(uuid,uuid,text,uuid) TO service_role;
CREATE TABLE public.client_directory_listings(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),source_key text NOT NULL UNIQUE,slug text NOT NULL UNIQUE,name text NOT NULL,website_url text NOT NULL,domain text NOT NULL,tagline text,description text,category text NOT NULL DEFAULT 'Software',logo_url text,image_url text,status text NOT NULL DEFAULT 'queued',published_at timestamptz,updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.client_directory_listings TO anon,authenticated;
GRANT ALL ON public.client_directory_listings TO service_role;
ALTER TABLE public.client_directory_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY directory_public_published ON public.client_directory_listings FOR SELECT TO anon,authenticated USING(status='published' AND published_at<=now());
CREATE POLICY directory_server ON public.client_directory_listings FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE TABLE public.client_directory_jobs(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),order_id uuid REFERENCES public.orders(id),listing_id uuid REFERENCES public.client_directory_listings(id),website_url text NOT NULL,company_name text,status text NOT NULL DEFAULT 'queued',error_message text,attempts integer NOT NULL DEFAULT 0,started_at timestamptz,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(order_id));
GRANT ALL ON public.client_directory_jobs TO service_role;
ALTER TABLE public.client_directory_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY directory_jobs_server ON public.client_directory_jobs FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE INDEX directory_jobs_queued ON public.client_directory_jobs(status,created_at);
CREATE OR REPLACE FUNCTION public.queue_client_directory() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE org public.organizations; BEGIN
IF NEW.status='paid' AND NEW.environment='live' AND NEW.archived_at IS NULL AND coalesce(NEW.metadata->>'simulation','false')<>'true' AND NEW.organization_id IS NOT NULL THEN
SELECT * INTO org FROM public.organizations WHERE id=NEW.organization_id AND active AND archived_at IS NULL;
IF org.website_url IS NOT NULL THEN INSERT INTO public.client_directory_jobs(order_id,website_url,company_name) VALUES(NEW.id,org.website_url,org.name) ON CONFLICT(order_id) DO NOTHING; END IF; END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.queue_client_directory() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.queue_client_directory() TO service_role;
CREATE TRIGGER order_client_directory AFTER INSERT OR UPDATE OF status,organization_id ON public.orders FOR EACH ROW EXECUTE FUNCTION public.queue_client_directory();
CREATE OR REPLACE FUNCTION public.claim_directory_job(_job_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE j public.client_directory_jobs; BEGIN
IF auth.role() IS DISTINCT FROM 'service_role' THEN RAISE EXCEPTION 'Server only' USING ERRCODE='42501'; END IF;
UPDATE public.client_directory_jobs SET status='processing',started_at=now(),updated_at=now(),attempts=attempts+1 WHERE id=_job_id AND status='queued' RETURNING * INTO j;
RETURN CASE WHEN j.id IS NULL THEN NULL ELSE to_jsonb(j) END; END $$;
REVOKE ALL ON FUNCTION public.claim_directory_job(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_directory_job(uuid) TO service_role;