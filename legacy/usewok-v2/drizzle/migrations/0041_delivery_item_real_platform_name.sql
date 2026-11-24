CREATE OR REPLACE FUNCTION public.fill_item_platform_name() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
DECLARE r public.delivery_resources;
BEGIN
  IF NEW.delivery_resource_id IS NOT NULL AND (NEW.title IS NULL OR NEW.title = 'Directory listing' OR NEW.resource_snapshot->>'name' IS NULL) THEN
    SELECT * INTO r FROM public.delivery_resources WHERE id = NEW.delivery_resource_id;
    IF FOUND THEN
      NEW.title := r.name;
      NEW.resource_snapshot := coalesce(NEW.resource_snapshot,'{}'::jsonb) || jsonb_build_object('name', r.name, 'resource_type', r.resource_type, 'destination_url', coalesce(r.website_url, r.destination_url), 'domain', r.domain);
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS fill_item_platform_name ON public.order_delivery_items;
CREATE TRIGGER fill_item_platform_name BEFORE INSERT OR UPDATE OF delivery_resource_id, title ON public.order_delivery_items FOR EACH ROW EXECUTE FUNCTION public.fill_item_platform_name();