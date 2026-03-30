-- DB Delta Migration: Align current schema with web app auth + security
-- Apply this AFTER your existing schema has already been created.

begin;

-- =====================================================
-- 1) PROFILES: Support both phone and email signups
-- =====================================================

-- If users sign up with email, phone_number may be null.
alter table public.profiles
  alter column phone_number drop not null;

-- Optional but recommended: store email in profile for easier display/filtering.
alter table public.profiles
  add column if not exists email text;

-- Keep phone unique when present.
create unique index if not exists idx_profiles_phone_number_unique
  on public.profiles(phone_number)
  where phone_number is not null;

-- Keep email unique when present.
create unique index if not exists idx_profiles_email_unique
  on public.profiles(email)
  where email is not null;

-- =====================================================
-- 2) PROFILES RLS: tighten and make idempotent
-- =====================================================

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- Optional: allow user to delete own profile row.
drop policy if exists "Users can delete own profile" on public.profiles;
create policy "Users can delete own profile"
  on public.profiles
  for delete
  to authenticated
  using (auth.uid() = id);

-- =====================================================
-- 3) MARKET + KNOWLEDGE RLS: limit reads to authenticated
-- =====================================================

alter table public.market_prices enable row level security;
alter table public.crop_knowledge enable row level security;

drop policy if exists "Anyone can view market prices" on public.market_prices;
create policy "Anyone can view market prices"
  on public.market_prices
  for select
  to authenticated
  using (true);

drop policy if exists "Anyone can view crop knowledge" on public.crop_knowledge;
create policy "Anyone can view crop knowledge"
  on public.crop_knowledge
  for select
  to authenticated
  using (true);

-- =====================================================
-- 4) Optional compatibility column for market region filtering
-- =====================================================
-- Your current app can work without this, but this improves region filters.

alter table public.market_prices
  add column if not exists region text;

create index if not exists idx_market_prices_region_recorded_date
  on public.market_prices(region, recorded_date desc);

commit;
