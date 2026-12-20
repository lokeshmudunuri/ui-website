-- =============================================================================
-- Chiranjeevi Dhaba — initial schema
-- PostgreSQL 15+ / Supabase compatible (safe to run on plain PostgreSQL).
-- Run order: 0001_init.sql only. Idempotent (IF NOT EXISTS / OR REPLACE).
-- =============================================================================

create extension if not exists citext;

-- ── Enum ────────────────────────────────────────────────────────────────────
do $$
begin
  create type reservation_status as enum (
    'pending', 'confirmed', 'rejected', 'cancelled', 'completed', 'no_show'
  );
exception
  when duplicate_object then null;
end $$;

-- ── Shared trigger function: keep updated_at fresh ──────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Admin users ─────────────────────────────────────────────────────────────
create table if not exists public.admin_users (
  id            uuid primary key default gen_random_uuid(),
  email         citext not null unique,
  password_hash text not null,
  full_name     text not null default '',
  role          text not null default 'admin' check (role in ('admin', 'manager', 'owner')),
  is_active     boolean not null default true,
  -- Reserved for a future Supabase Auth linkage (auth.users.id).
  user_id       uuid unique,
  last_login_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint admin_users_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

-- ── Restaurant settings (single row enforced by check) ─────────────────────
create table if not exists public.restaurant_settings (
  id              smallint primary key default 1 check (id = 1),
  name            text not null default 'Chiranjeevi Dhaba',
  tagline         text not null default '',
  description     text not null default '',
  phone           text not null default '',
  whatsapp        text not null default '',
  email           text not null default '',
  address_line1   text not null default '',
  address_line2   text not null default '',
  city            text not null default '',
  state           text not null default '',
  postal_code     text not null default '',
  country         text not null default 'India',
  latitude        numeric(9, 6) check (latitude is null or (latitude between -90 and 90)),
  longitude       numeric(9, 6) check (longitude is null or (longitude between -180 and 180)),
  google_place_id text not null default '',
  google_maps_url text not null default '',
  google_review_url text not null default '',
  instagram_url   text not null default '',
  facebook_url    text not null default '',
  opening_hours   jsonb not null default '{}'::jsonb,
  booking_rules   jsonb not null default '{}'::jsonb,
  public_menu_url text not null default '',
  is_demo_content boolean not null default true,
  updated_at      timestamptz not null default now()
);

insert into public.restaurant_settings (id)
values (1)
on conflict (id) do nothing;

-- ── Menu categories ─────────────────────────────────────────────────────────
create table if not exists public.menu_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 1 and 80),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Menu items ──────────────────────────────────────────────────────────────
create table if not exists public.menu_items (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid not null references public.menu_categories (id) on delete restrict,
  name          text not null check (char_length(name) between 1 and 120),
  slug          text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description   text not null default '',
  price         numeric(10, 2) not null check (price >= 0 and price <= 100000),
  is_vegetarian boolean not null default true,
  is_available  boolean not null default true,
  is_featured   boolean not null default false,
  is_spicy      boolean not null default false,
  image_url     text,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint menu_items_category_slug_unique unique (category_id, slug)
);

create index if not exists menu_items_category_sort_idx
  on public.menu_items (category_id, sort_order, name);

-- ── Reservations ────────────────────────────────────────────────────────────
create table if not exists public.reservations (
  id               uuid primary key default gen_random_uuid(),
  reference        text not null unique check (reference ~ '^CD-[A-Z0-9]{6}$'),
  guest_name       text not null check (char_length(guest_name) between 2 and 80),
  phone            text not null check (char_length(phone) between 8 and 20),
  email            text,
  reservation_date date not null,
  time_slot        time not null,
  guests           integer not null check (guests between 1 and 50),
  special_requests text check (special_requests is null or char_length(special_requests) <= 500),
  status           public.reservation_status not null default 'pending',
  admin_notes      text check (admin_notes is null or char_length(admin_notes) <= 1000),
  source           text not null default 'website' check (source in ('website', 'phone', 'walk_in', 'admin')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Fast capacity lookups for active statuses and admin list filters.
create index if not exists reservations_active_slot_idx
  on public.reservations (reservation_date, time_slot)
  where status in ('pending', 'confirmed');
create index if not exists reservations_date_idx on public.reservations (reservation_date desc);
create index if not exists reservations_status_idx on public.reservations (status);
create index if not exists reservations_created_idx on public.reservations (created_at desc);

-- ── updated_at triggers ─────────────────────────────────────────────────────
drop trigger if exists admin_users_set_updated_at on public.admin_users;
create trigger admin_users_set_updated_at
  before update on public.admin_users
  for each row execute function public.set_updated_at();

drop trigger if exists restaurant_settings_set_updated_at on public.restaurant_settings;
create trigger restaurant_settings_set_updated_at
  before update on public.restaurant_settings
  for each row execute function public.set_updated_at();

drop trigger if exists menu_categories_set_updated_at on public.menu_categories;
create trigger menu_categories_set_updated_at
  before update on public.menu_categories
  for each row execute function public.set_updated_at();

drop trigger if exists menu_items_set_updated_at on public.menu_items;
create trigger menu_items_set_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

drop trigger if exists reservations_set_updated_at on public.reservations;
create trigger reservations_set_updated_at
  before update on public.reservations
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Row Level Security
-- The Express API connects as the table owner (bypasses RLS) and enforces all
-- authorization itself. These policies protect direct Supabase access with the
-- public `anon` / `authenticated` API keys.
-- =============================================================================

-- Identity helper: reads the JWT "sub" claim PostgREST exposes as a GUC, and
-- returns NULL on plain PostgreSQL (so every admin policy denies by default).
create or replace function public.current_admin_user_id()
returns uuid
language sql
stable
as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = public.current_admin_user_id() and is_active
  );
$$;

alter table public.admin_users enable row level security;
alter table public.restaurant_settings enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.reservations enable row level security;

-- admin_users ───────────────────────────────────────────────────────────────
drop policy if exists admin_users_select_self on public.admin_users;
create policy admin_users_select_self on public.admin_users
  for select to authenticated
  using (user_id = public.current_admin_user_id() or public.is_admin());

drop policy if exists admin_users_manage_admins on public.admin_users;
create policy admin_users_manage_admins on public.admin_users
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- restaurant_settings ───────────────────────────────────────────────────────
drop policy if exists restaurant_settings_admin_all on public.restaurant_settings;
create policy restaurant_settings_admin_all on public.restaurant_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- menu_categories ───────────────────────────────────────────────────────────
drop policy if exists menu_categories_public_read on public.menu_categories;
create policy menu_categories_public_read on public.menu_categories
  for select to anon, authenticated
  using (is_active);

drop policy if exists menu_categories_admin_all on public.menu_categories;
create policy menu_categories_admin_all on public.menu_categories
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- menu_items ────────────────────────────────────────────────────────────────
drop policy if exists menu_items_public_read on public.menu_items;
create policy menu_items_public_read on public.menu_items
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.menu_categories c
      where c.id = menu_items.category_id and c.is_active
    )
  );

drop policy if exists menu_items_admin_all on public.menu_items;
create policy menu_items_admin_all on public.menu_items
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- reservations: never exposed to anon; only mapped admins can read or manage.
drop policy if exists reservations_admin_all on public.reservations;
create policy reservations_admin_all on public.reservations
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ── Supabase role grants (skipped on plain PostgreSQL) ─────────────────────
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant usage on schema public to anon';
    execute 'grant select on public.menu_categories, public.menu_items to anon';
    execute 'revoke insert, update, delete on all tables in schema public from anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant usage on schema public to authenticated';
    execute 'grant select, insert, update, delete on public.admin_users, public.restaurant_settings, public.menu_categories, public.menu_items, public.reservations to authenticated';
  end if;
  execute 'grant execute on function public.current_admin_user_id() to public';
  execute 'grant execute on function public.is_admin() to public';
end $$;
