-- SyncWave Phase 2 / Part 1: Profiles, Auto-Profile Trigger, and Registered Device Identity
-- Non-breaking extension over 202612050001_syncwave_core.sql

-- 1. User Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.registered_devices to authenticated;

drop policy if exists "profiles_select_self_or_comember" on public.profiles;
create policy "profiles_select_self_or_comember"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.workspace_members m1
      join public.workspace_members m2 on m1.workspace_id = m2.workspace_id
      where m1.user_id = auth.uid()
        and m2.user_id = profiles.id
    )
  );

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Automatically create a profile row after signup / OAuth user creation
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(coalesce(new.email, ''), '@', 1),
      'SyncWave User'
    ),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any already-registered auth.users
insert into public.profiles (id, display_name, avatar_url)
select
  u.id,
  coalesce(
    u.raw_user_meta_data->>'full_name',
    u.raw_user_meta_data->>'name',
    split_part(coalesce(u.email, ''), '@', 1),
    'SyncWave User'
  ),
  u.raw_user_meta_data->>'avatar_url'
from auth.users u
on conflict (id) do nothing;

-- 2. Extend registered_devices with P1.3 identity columns (keeping existing device_id for sync-transport compatibility)
alter table public.registered_devices
  add column if not exists installation_id text,
  add column if not exists device_type text check (device_type in ('desktop', 'tablet', 'mobile', 'unknown')),
  add column if not exists browser_name text,
  add column if not exists os_name text,
  add column if not exists revoked_at timestamptz;

update public.registered_devices
set installation_id = coalesce(installation_id, device_id)
where installation_id is null;

create or replace function public.sync_device_ids()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.installation_id := coalesce(nullif(new.installation_id, ''), new.device_id);
  new.device_id := coalesce(nullif(new.device_id, ''), new.installation_id);
  return new;
end;
$$;

drop trigger if exists trg_registered_devices_sync_ids on public.registered_devices;
create trigger trg_registered_devices_sync_ids
  before insert or update on public.registered_devices
  for each row execute function public.sync_device_ids();

alter table public.registered_devices
  alter column installation_id set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'registered_devices_user_installation_unique'
  ) then
    alter table public.registered_devices
      add constraint registered_devices_user_installation_unique unique (user_id, installation_id);
  end if;
end $$;

-- Allow authenticated owners to insert/update/revoke their own devices
drop policy if exists "registered_devices_insert_self" on public.registered_devices;
create policy "registered_devices_insert_self"
  on public.registered_devices for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "registered_devices_update_self" on public.registered_devices;
create policy "registered_devices_update_self"
  on public.registered_devices for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
