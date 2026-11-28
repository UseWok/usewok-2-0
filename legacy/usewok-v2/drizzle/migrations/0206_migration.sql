alter table public.brand_studio_items add column if not exists index_due_at timestamptz, add column if not exists index_slug text;
create index if not exists brand_studio_items_index_due on public.brand_studio_items (index_due_at) where index_due_at is not null;
alter table public.brand_studio_blogs add column if not exists indexnow_key text;
update public.brand_studio_blogs set indexnow_key = md5(random()::text || clock_timestamp()::text || id::text) where indexnow_key is null;
alter table public.brand_studio_blogs alter column indexnow_key set default md5(random()::text || clock_timestamp()::text);