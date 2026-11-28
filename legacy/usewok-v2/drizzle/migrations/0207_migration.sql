alter table public.writing_campaigns
  add column if not exists business_email text,
  add column if not exists slogan text,
  add column if not exists seo_description text,
  add column if not exists other_info text,
  add column if not exists audience_segments text[] not null default '{}',
  add column if not exists competitors jsonb not null default '[]'::jsonb,
  add column if not exists audience_notes text,
  add column if not exists presentation_image text,
  add column if not exists brand_images jsonb not null default '[]'::jsonb,
  add column if not exists profile_generated_at timestamptz;

create table if not exists public.workspace_news (
  id uuid primary key default gen_random_uuid(),
  image_url text,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 1000),
  url text not null check (url ~ '^(https?://|/)'),
  link_label text,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists workspace_news_created_idx on public.workspace_news (created_at desc, id desc);
alter table public.workspace_news enable row level security;
grant select on public.workspace_news to authenticated;
grant insert on public.workspace_news to authenticated;
grant all on public.workspace_news to service_role;
create policy "Signed-in users read news" on public.workspace_news for select to authenticated using (true);
create policy "Admins add news" on public.workspace_news for insert to authenticated with check (public.has_role(auth.uid(), 'admin') and created_by = auth.uid());

-- Credit alerts: once per crossing of 10% and of 0.
create or replace function public.ai_credit_wallet_alerts() returns trigger
language plpgsql security definer set search_path = public as $$
declare old_left numeric := coalesce(old.granted,0) - coalesce(old.used,0);
        new_left numeric := coalesce(new.granted,0) - coalesce(new.used,0);
begin
  if new.user_id is null or coalesce(new.granted,0) <= 0 then return new; end if;
  if new_left <= 0 and old_left > 0 then
    insert into public.notifications(user_id, type, title, target_url) values (new.user_id, 'credits_empty', 'AI credits are used up', '/app/settings');
  elsif new_left <= new.granted * 0.1 and old_left > old.granted * 0.1 then
    insert into public.notifications(user_id, type, title, target_url) values (new.user_id, 'credits_low', '10% of AI credits left', '/app/settings');
  end if;
  return new;
end $$;
drop trigger if exists ai_credit_wallet_alerts on public.ai_credit_wallets;
create trigger ai_credit_wallet_alerts after update of used, granted on public.ai_credit_wallets
  for each row execute function public.ai_credit_wallet_alerts();