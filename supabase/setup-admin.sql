-- Run as the project owner in the SQL editor. Replace this placeholder first.
begin;
set local swiss.owner_email = 'REPLACE_WITH_CONFIRMED_EMAIL';
do $$
begin
  if (select count(*) from auth.users where lower(email) = lower(current_setting('swiss.owner_email'))
      and email_confirmed_at is not null) <> 1 then
    raise exception 'Create one confirmed staff account and enter its email at the top of this file.';
  end if;
end $$;

create table if not exists public.agency_staff (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.agency_staff enable row level security;
revoke all on public.agency_staff from public, anon, authenticated;
grant select on public.agency_staff to anon, authenticated;
drop policy if exists own_role on public.agency_staff;
create policy own_role on public.agency_staff for select to authenticated using (user_id = (select auth.uid()));
insert into public.agency_staff select id from auth.users
where lower(email) = lower(current_setting('swiss.owner_email')) and email_confirmed_at is not null
on conflict do nothing;

create or replace function public.is_agency_staff() returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists (select from public.agency_staff where user_id = (select auth.uid()))
$$;
revoke all on function public.is_agency_staff() from public;
grant execute on function public.is_agency_staff() to anon, authenticated;

-- Only the Auth trigger writes verified email addresses. Clients cannot supply an identity.
create table if not exists public.agency_customers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  joined_at timestamptz not null default now(),
  suspended boolean not null default false
);
alter table public.agency_customers enable row level security;
revoke all on public.agency_customers from public, anon, authenticated;
grant select, update(suspended) on public.agency_customers to authenticated;
drop policy if exists customer_read on public.agency_customers;
create policy customer_read on public.agency_customers for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_agency_staff()));
drop policy if exists manage_access on public.agency_customers;
create policy manage_access on public.agency_customers for update to authenticated
using ((select public.is_agency_staff()) and user_id <> (select auth.uid()))
with check ((select public.is_agency_staff()) and user_id <> (select auth.uid()));

create schema if not exists swiss_private;
revoke all on schema swiss_private from public, anon, authenticated;
create or replace function swiss_private.sync_customer() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null and new.email is not null then
    insert into public.agency_customers(user_id,email) values (new.id,new.email)
    on conflict(user_id) do update set email=excluded.email;
  end if;
  return new;
end $$;
revoke all on function swiss_private.sync_customer() from public, anon, authenticated;
drop trigger if exists swiss_customer on auth.users;
create trigger swiss_customer after insert or update of email,email_confirmed_at on auth.users
for each row execute function swiss_private.sync_customer();
insert into public.agency_customers(user_id,email)
select id,email from auth.users where email is not null and email_confirmed_at is not null
on conflict(user_id) do update set email=excluded.email;

create or replace function public.agency_member() returns boolean
language sql stable security invoker set search_path = '' as $$
  select exists(select from public.agency_customers where user_id = (select auth.uid()) and not suspended)
$$;
revoke all on function public.agency_member() from public, anon;
grant execute on function public.agency_member() to authenticated;

create table if not exists public.agency_saved (
  user_id uuid references public.agency_customers(user_id) on delete cascade,
  item text check(length(item) between 1 and 160),
  primary key(user_id,item)
);
alter table public.agency_saved enable row level security;
revoke all on public.agency_saved from public, anon, authenticated;
grant select,insert,delete on public.agency_saved to authenticated;
drop policy if exists personal_saves on public.agency_saved;
create policy personal_saves on public.agency_saved for all to authenticated
using (user_id = (select auth.uid()) and (select public.agency_member()))
with check (user_id = (select auth.uid()) and (select public.agency_member()));

create table if not exists public.agency_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.agency_customers(user_id) on delete cascade,
  subject text not null check (length(trim(subject)) between 1 and 160),
  body text not null check (length(trim(body)) between 1 and 2400),
  staff boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists agency_conversation on public.agency_messages(user_id,created_at desc);
alter table public.agency_messages enable row level security;
revoke all on public.agency_messages from public, anon, authenticated;
grant select, insert(user_id, subject, body, staff) on public.agency_messages to authenticated;
drop policy if exists read_messages on public.agency_messages;
create policy read_messages on public.agency_messages for select to authenticated
using ((select public.is_agency_staff()) or (user_id = (select auth.uid()) and (select public.agency_member())));
drop policy if exists write_messages on public.agency_messages;
create policy write_messages on public.agency_messages for insert to authenticated
with check ((staff and (select public.is_agency_staff())) or
  (not staff and user_id = (select auth.uid()) and (select public.agency_member())));

create table if not exists public.agency_settings (
  id int primary key check (id=1),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content)='object')
);
insert into public.agency_settings(id) values (1) on conflict do nothing;
alter table public.agency_settings enable row level security;
revoke all on public.agency_settings from public, anon, authenticated;
grant select on public.agency_settings to anon, authenticated;
grant update(content) on public.agency_settings to authenticated;
drop policy if exists read_content on public.agency_settings;
create policy read_content on public.agency_settings for select using (true);
drop policy if exists edit_content on public.agency_settings;
create policy edit_content on public.agency_settings for update to authenticated
using ((select public.is_agency_staff())) with check ((select public.is_agency_staff()));

-- Restrictive gates also apply to permissive policies from the previous dashboard.
alter table public.offers add column if not exists featured boolean not null default false,
  add column if not exists publish_on date;
alter table public.offers enable row level security;
revoke all on public.offers from public, anon, authenticated;
grant select on public.offers to anon, authenticated;
grant insert,update,delete on public.offers to authenticated;
drop policy if exists swiss_visible on public.offers;
create policy swiss_visible on public.offers as restrictive for select to anon, authenticated
using ((select public.is_agency_staff()) or
  (active and (publish_on is null or publish_on <= (now() at time zone 'Europe/Skopje')::date)
  -- The original offers table stores ISO dates as text.
  and (nullif(end_date::text, '') is null or end_date::text >= to_char(now() at time zone 'Europe/Skopje', 'YYYY-MM-DD'))
  and not (title='Jshs' and destination='Shhshs')));
drop policy if exists swiss_read on public.offers;
create policy swiss_read on public.offers for select to anon, authenticated using (true);
drop policy if exists swiss_manage on public.offers;
create policy swiss_manage on public.offers for all to authenticated
using ((select public.is_agency_staff())) with check ((select public.is_agency_staff()));
drop policy if exists swiss_insert on public.offers;
create policy swiss_insert on public.offers as restrictive for insert to anon,authenticated
with check ((select public.is_agency_staff()));
drop policy if exists swiss_update on public.offers;
create policy swiss_update on public.offers as restrictive for update to anon,authenticated
using ((select public.is_agency_staff())) with check ((select public.is_agency_staff()));
drop policy if exists swiss_delete on public.offers;
create policy swiss_delete on public.offers as restrictive for delete to anon,authenticated
using ((select public.is_agency_staff()));

-- The offers bucket contains public artwork only. Leave other buckets alone.
drop policy if exists swiss_artwork on storage.objects;
create policy swiss_artwork on storage.objects for all to authenticated
using (bucket_id='offers' and (select public.is_agency_staff()))
with check (bucket_id='offers' and (select public.is_agency_staff()));
drop policy if exists swiss_art_insert on storage.objects;
create policy swiss_art_insert on storage.objects as restrictive for insert to anon,authenticated
with check (bucket_id<>'offers' or (select public.is_agency_staff()));
drop policy if exists swiss_art_update on storage.objects;
create policy swiss_art_update on storage.objects as restrictive for update to anon,authenticated
using (bucket_id<>'offers' or (select public.is_agency_staff()))
with check (bucket_id<>'offers' or (select public.is_agency_staff()));
drop policy if exists swiss_art_delete on storage.objects;
create policy swiss_art_delete on storage.objects as restrictive for delete to anon,authenticated
using (bucket_id<>'offers' or (select public.is_agency_staff()));
-- Realtime delivers inserts according to each subscriber's SELECT policies.
do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime' and not puballtables)
    and not exists (select 1 from pg_publication_tables where pubname='supabase_realtime'
      and schemaname='public' and tablename='agency_messages') then
    alter publication supabase_realtime add table public.agency_messages;
  end if;
end $$;
notify pgrst, 'reload schema';
commit;
