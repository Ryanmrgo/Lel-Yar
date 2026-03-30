# Supabase Schema and RLS Guide

## 1) Overview

This document defines the initial PostgreSQL schema and Row Level Security (RLS) setup for Lel_Yar.

Goals:
- Keep data private by default.
- Allow safe reads/writes for authenticated users.
- Keep region-based public data readable for app users.

## 2) SQL Schema

```sql
-- Recommended extension for UUID generation if needed
create extension if not exists "pgcrypto";

-- Users profile table (linked 1:1 with auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text,
  name text,
  age_range text,
  region text,
  created_at timestamptz not null default now()
);

-- Market price snapshots
create table if not exists public.market_prices (
  id bigserial primary key,
  crop_name text not null,
  price numeric(12,2) not null,
  date date not null,
  region text not null,
  created_at timestamptz not null default now()
);

-- Weather cache snapshots by region
create table if not exists public.weather_cache (
  id bigserial primary key,
  region text not null,
  forecast_data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Optional: chat history for continuity
create table if not exists public.chat_messages (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  message text not null,
  image_url text,
  created_at timestamptz not null default now()
);

-- Optional: sync audit logs
create table if not exists public.sync_log (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  status text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);
```

## 3) Index Recommendations

```sql
create index if not exists idx_market_prices_region_date on public.market_prices(region, date desc);
create index if not exists idx_market_prices_crop_region_date on public.market_prices(crop_name, region, date desc);
create index if not exists idx_weather_cache_region_updated_at on public.weather_cache(region, updated_at desc);
create index if not exists idx_chat_messages_user_created_at on public.chat_messages(user_id, created_at desc);
create index if not exists idx_sync_log_user_created_at on public.sync_log(user_id, created_at desc);
```

## 4) Enable RLS

```sql
alter table public.users enable row level security;
alter table public.market_prices enable row level security;
alter table public.weather_cache enable row level security;
alter table public.chat_messages enable row level security;
alter table public.sync_log enable row level security;
```

## 5) RLS Policies

## users table

```sql
-- Authenticated users can read only their own profile
create policy "users_select_own"
on public.users
for select
to authenticated
using (auth.uid() = id);

-- Authenticated users can insert only their own profile row
create policy "users_insert_own"
on public.users
for insert
to authenticated
with check (auth.uid() = id);

-- Authenticated users can update only their own profile
create policy "users_update_own"
on public.users
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Optional: allow users to delete own profile row
create policy "users_delete_own"
on public.users
for delete
to authenticated
using (auth.uid() = id);
```

## market_prices table

```sql
-- All authenticated users can read market data
create policy "market_prices_select_authenticated"
on public.market_prices
for select
to authenticated
using (true);

-- Write access should be done by backend/service-role only.
-- Do not create insert/update/delete policies for authenticated users.
```

## weather_cache table

```sql
-- All authenticated users can read weather cache
create policy "weather_cache_select_authenticated"
on public.weather_cache
for select
to authenticated
using (true);

-- Write access should be backend/service-role only.
```

## chat_messages table

```sql
-- Read only own messages
create policy "chat_messages_select_own"
on public.chat_messages
for select
to authenticated
using (auth.uid() = user_id);

-- Insert only own messages
create policy "chat_messages_insert_own"
on public.chat_messages
for insert
to authenticated
with check (auth.uid() = user_id);

-- Optional: delete own messages
create policy "chat_messages_delete_own"
on public.chat_messages
for delete
to authenticated
using (auth.uid() = user_id);
```

## sync_log table

```sql
-- Read only own logs
create policy "sync_log_select_own"
on public.sync_log
for select
to authenticated
using (auth.uid() = user_id);

-- Insert own logs (or null user_id for system events)
create policy "sync_log_insert_own_or_null"
on public.sync_log
for insert
to authenticated
with check (user_id is null or auth.uid() = user_id);
```

## 6) Storage Buckets (Recommended)

## Buckets

- `chat-images` (private): for AI chat image uploads.
- `profile-assets` (private or public based on UX): optional user avatars.

## Storage Policy Direction

- Allow authenticated upload/read only to user-owned folder prefix:
- Path pattern: `<auth.uid()>/...`
- Deny cross-user object access.

## 7) Account Deletion Strategy

Use a secure backend function (Edge Function or FastAPI admin endpoint) with service-role key:
- Delete `chat_messages` by `user_id`
- Delete `sync_log` by `user_id`
- Delete storage objects under `<user_id>/`
- Delete `public.users` row
- Delete auth user from `auth.users`

Do not expose service-role keys in the React app.

## 8) Migration Order

1. Create tables.
2. Add indexes.
3. Enable RLS.
4. Add policies.
5. Verify with test users in Supabase SQL editor.

## 9) Validation Queries

```sql
-- Verify profile row is self-scoped
select * from public.users where id = auth.uid();

-- Verify market/weather are readable
select * from public.market_prices limit 5;
select * from public.weather_cache limit 5;

-- Verify chat history is user scoped
select * from public.chat_messages order by created_at desc limit 20;
```
