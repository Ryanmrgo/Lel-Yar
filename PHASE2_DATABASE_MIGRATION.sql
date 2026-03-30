-- Phase 2 migration for offline sync + AI chat support
-- Run in Supabase SQL Editor after your auth/profile tables exist.

create table if not exists public.weather_cache (
  id bigserial primary key,
  region text not null,
  forecast_data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  message text not null,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.sync_log (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  status text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_weather_cache_region_updated_at on public.weather_cache(region, updated_at desc);
create index if not exists idx_chat_messages_user_created_at on public.chat_messages(user_id, created_at desc);
create index if not exists idx_sync_log_user_created_at on public.sync_log(user_id, created_at desc);

alter table public.weather_cache enable row level security;
alter table public.chat_messages enable row level security;
alter table public.sync_log enable row level security;

-- All authenticated users can read weather cache.
drop policy if exists "weather_cache_select_authenticated" on public.weather_cache;
create policy "weather_cache_select_authenticated"
on public.weather_cache
for select
to authenticated
using (true);

-- chat_messages is private per user.
drop policy if exists "chat_messages_select_own" on public.chat_messages;
create policy "chat_messages_select_own"
on public.chat_messages
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "chat_messages_insert_own" on public.chat_messages;
create policy "chat_messages_insert_own"
on public.chat_messages
for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "chat_messages_delete_own" on public.chat_messages;
create policy "chat_messages_delete_own"
on public.chat_messages
for delete
to authenticated
using (auth.uid() = user_id);

-- sync_log is private per user.
drop policy if exists "sync_log_select_own" on public.sync_log;
create policy "sync_log_select_own"
on public.sync_log
for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "sync_log_insert_own_or_null" on public.sync_log;
create policy "sync_log_insert_own_or_null"
on public.sync_log
for insert
to authenticated
with check (user_id is null or auth.uid() = user_id);
