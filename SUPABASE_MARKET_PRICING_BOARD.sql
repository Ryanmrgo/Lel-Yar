begin;

create extension if not exists pgcrypto;

create table if not exists public.market_pricing_board (
  id uuid primary key,
  "group" text,
  main_category text,
  category text,
  item_category text,
  item_details text not null,
  date date not null,
  lowest_price numeric(12, 2) not null,
  highest_price numeric(12, 2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint market_pricing_board_price_check check (highest_price >= lowest_price)
);

create table if not exists public.market_pricing_board_staging (
  id text,
  "group" text,
  main_category text,
  category text,
  item_category text,
  item_details text,
  date text,
  lowest_price text,
  highest_price text
);

alter table public.market_pricing_board
  add column if not exists "group" text,
  add column if not exists main_category text,
  add column if not exists category text,
  add column if not exists item_category text,
  add column if not exists item_details text,
  add column if not exists date date,
  add column if not exists lowest_price numeric(12, 2),
  add column if not exists highest_price numeric(12, 2),
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_market_pricing_board_date
  on public.market_pricing_board(date desc);

create index if not exists idx_market_pricing_board_item_category
  on public.market_pricing_board(item_category);

create index if not exists idx_market_pricing_board_item_details
  on public.market_pricing_board(item_details);

create or replace function public.set_updated_at_market_pricing_board()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_market_pricing_board_updated_at on public.market_pricing_board;
create trigger trg_market_pricing_board_updated_at
before update on public.market_pricing_board
for each row
execute function public.set_updated_at_market_pricing_board();

alter table public.market_pricing_board enable row level security;

drop policy if exists "market_pricing_board_select_authenticated" on public.market_pricing_board;
create policy "market_pricing_board_select_authenticated"
on public.market_pricing_board
for select
to authenticated
using (true);

/*
After importing cleaned_market_pricing.csv into public.market_pricing_board_staging,
run this upsert to convert data types and load into public.market_pricing_board.
*/
insert into public.market_pricing_board (
  id,
  "group",
  main_category,
  category,
  item_category,
  item_details,
  date,
  lowest_price,
  highest_price
)
select
  id::uuid,
  nullif("group", ''),
  nullif(main_category, ''),
  nullif(category, ''),
  nullif(item_category, ''),
  coalesce(nullif(item_details, ''), 'Unknown'),
  to_date(date, 'DD-MM-YYYY'),
  nullif(replace(lowest_price, ',', ''), '')::numeric,
  nullif(replace(highest_price, ',', ''), '')::numeric
from public.market_pricing_board_staging
where nullif(id, '') is not null
  and nullif(date, '') is not null
  and nullif(item_details, '') is not null
  and nullif(lowest_price, '') is not null
  and nullif(highest_price, '') is not null
on conflict (id)
do update
set
  "group" = excluded."group",
  main_category = excluded.main_category,
  category = excluded.category,
  item_category = excluded.item_category,
  item_details = excluded.item_details,
  date = excluded.date,
  lowest_price = excluded.lowest_price,
  highest_price = excluded.highest_price,
  updated_at = now();

commit;
