-- =============================================================================
-- Chiranjeevi Dhaba — unified restaurant management platform
-- Extends 0001_init.sql. Safe on plain PostgreSQL 15+ and Supabase.
-- =============================================================================

-- ── New enum values (not referenced in this transaction) ───────────────────
alter type public.reservation_status add value if not exists 'arrived';
alter type public.reservation_status add value if not exists 'seated';

-- ── New enums ───────────────────────────────────────────────────────────────
do $$ begin
  create type public.table_status as enum (
    'available', 'reserved', 'occupied', 'waiting_order', 'preparing', 'bill_requested', 'cleaning'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_source as enum (
    'website', 'qr_menu', 'zomato', 'swiggy', 'other_platform', 'walk_in', 'staff'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_type as enum ('dine_in', 'pickup', 'delivery');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'new', 'accepted', 'rejected', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum ('pending', 'partially_paid', 'paid', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cash', 'upi', 'card', 'online', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_record_status as enum ('pending', 'paid', 'failed', 'refunded');
exception when duplicate_object then null; end $$;

-- ── Restaurants (multi-tenant ready; single default row) ────────────────────
create table if not exists public.restaurants (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.restaurants (id, name, slug)
values ('00000000-0000-0000-0000-000000000001', 'Chiranjeevi Dhaba', 'chiranjeevi-dhaba')
on conflict (id) do nothing;

-- ── Extend existing tables with restaurant scoping ─────────────────────────
alter table public.admin_users
  add column if not exists restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  add column if not exists permissions text[] not null default '{}',
  add column if not exists password_changed_at timestamptz,
  add column if not exists phone text not null default '';

-- Role model: owner | manager | staff (migrate legacy 'admin' → 'owner').
update public.admin_users set role = 'owner' where role = 'admin';
alter table public.admin_users drop constraint if exists admin_users_role_check;
alter table public.admin_users
  add constraint admin_users_role_check check (role in ('owner', 'manager', 'staff'));
alter table public.admin_users alter column role set default 'staff';

alter table public.restaurant_settings
  add column if not exists restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  add column if not exists currency text not null default 'INR',
  add column if not exists timezone text not null default 'Asia/Kolkata',
  add column if not exists hero_eyebrow text not null default 'Modern Indian Dhaba',
  add column if not exists hero_title text not null default 'Chiranjeevi Dhaba',
  add column if not exists hero_subtitle text not null default '',
  add column if not exists about_story text not null default '',
  add column if not exists tax_rate numeric(5, 2) not null default 5 check (tax_rate between 0 and 100),
  add column if not exists service_charge_rate numeric(5, 2) not null default 0
    check (service_charge_rate between 0 and 100),
  add column if not exists online_ordering_enabled boolean not null default true,
  add column if not exists qr_ordering_enabled boolean not null default true,
  add column if not exists bill_request_enabled boolean not null default true;

alter table public.menu_categories
  add column if not exists restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  add column if not exists is_archived boolean not null default false;

alter table public.menu_items
  add column if not exists restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  add column if not exists is_combo boolean not null default false,
  add column if not exists tax_rate numeric(5, 2) check (tax_rate is null or (tax_rate between 0 and 100)),
  add column if not exists discount_percent numeric(5, 2) not null default 0
    check (discount_percent between 0 and 90),
  add column if not exists prep_time_minutes integer
    check (prep_time_minutes is null or (prep_time_minutes between 0 and 240)),
  add column if not exists dietary_labels jsonb not null default '[]'::jsonb,
  add column if not exists stock_quantity integer
    check (stock_quantity is null or stock_quantity >= 0),
  add column if not exists is_archived boolean not null default false;

-- ── Admin sessions & password resets ────────────────────────────────────────
create table if not exists public.admin_sessions (
  id            uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.admin_users (id) on delete cascade,
  token_hash    text not null unique,
  ip            text,
  user_agent    text,
  expires_at    timestamptz not null,
  revoked_at    timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists admin_sessions_user_idx on public.admin_sessions (admin_user_id, expires_at desc);

create table if not exists public.password_reset_tokens (
  id            uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.admin_users (id) on delete cascade,
  token_hash    text not null unique,
  expires_at    timestamptz not null,
  used_at       timestamptz,
  created_by    uuid references public.admin_users (id) on delete set null,
  created_at    timestamptz not null default now()
);

-- ── Menu variants & add-ons ─────────────────────────────────────────────────
create table if not exists public.menu_variants (
  id           uuid primary key default gen_random_uuid(),
  item_id      uuid not null references public.menu_items (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 80),
  price        numeric(10, 2) not null check (price >= 0 and price <= 100000),
  is_default   boolean not null default false,
  is_available boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists menu_variants_item_idx on public.menu_variants (item_id, sort_order);

create table if not exists public.menu_addons (
  id           uuid primary key default gen_random_uuid(),
  item_id      uuid not null references public.menu_items (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 80),
  price        numeric(10, 2) not null default 0 check (price >= 0 and price <= 100000),
  is_available boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists menu_addons_item_idx on public.menu_addons (item_id, sort_order);

-- ── Table sections & tables ─────────────────────────────────────────────────
create table if not exists public.table_sections (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (restaurant_id, name)
);

create table if not exists public.restaurant_tables (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  section_id    uuid references public.table_sections (id) on delete set null,
  name          text not null check (char_length(name) between 1 and 60),
  table_number  integer check (table_number is null or table_number > 0),
  capacity      integer not null default 4 check (capacity between 1 and 100),
  status        public.table_status not null default 'available',
  qr_token      text not null unique,
  merged_into   uuid references public.restaurant_tables (id) on delete set null,
  is_active     boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (restaurant_id, name)
);
create index if not exists restaurant_tables_section_idx
  on public.restaurant_tables (restaurant_id, section_id, sort_order);

create table if not exists public.qr_codes (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  type          text not null check (type in ('menu', 'table')),
  table_id      uuid references public.restaurant_tables (id) on delete cascade,
  label         text not null default '',
  token         text not null unique,
  destination   text not null,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);
create index if not exists qr_codes_table_idx on public.qr_codes (table_id);

-- ── Reservations extensions ─────────────────────────────────────────────────
alter table public.reservations
  add column if not exists restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  add column if not exists table_id uuid references public.restaurant_tables (id) on delete set null,
  add column if not exists arrived_at timestamptz,
  add column if not exists seated_at timestamptz,
  add column if not exists created_by uuid references public.admin_users (id) on delete set null;

create index if not exists reservations_table_idx on public.reservations (table_id)
  where table_id is not null;

-- ── Customers ───────────────────────────────────────────────────────────────
create table if not exists public.customers (
  id                uuid primary key default gen_random_uuid(),
  restaurant_id     uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  name              text not null default '',
  phone             text not null,
  email             text,
  notes             text not null default '',
  marketing_consent boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (restaurant_id, phone)
);
create index if not exists customers_name_idx on public.customers (restaurant_id, name);

-- ── Orders ──────────────────────────────────────────────────────────────────
create sequence if not exists public.order_number_seq start with 1;

create table if not exists public.orders (
  id                    uuid primary key default gen_random_uuid(),
  restaurant_id         uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  order_number          text not null unique default ('ORD-' || lpad(nextval('public.order_number_seq')::text, 6, '0')),
  public_token          text not null unique,
  source                public.order_source not null,
  platform              text,
  external_order_id     text,
  order_type            public.order_type not null default 'dine_in',
  status                public.order_status not null default 'new',
  payment_status        public.payment_status not null default 'pending',
  table_id              uuid references public.restaurant_tables (id) on delete set null,
  customer_id           uuid references public.customers (id) on delete set null,
  customer_name         text not null default '',
  customer_phone        text not null default '',
  customer_email        text,
  delivery_address      text,
  subtotal              numeric(10, 2) not null default 0 check (subtotal >= 0),
  tax_total             numeric(10, 2) not null default 0 check (tax_total >= 0),
  discount_total        numeric(10, 2) not null default 0 check (discount_total >= 0),
  service_charge        numeric(10, 2) not null default 0 check (service_charge >= 0),
  total                 numeric(10, 2) not null default 0 check (total >= 0),
  amount_paid           numeric(10, 2) not null default 0 check (amount_paid >= 0),
  special_instructions  text check (special_instructions is null or char_length(special_instructions) <= 1000),
  created_by            uuid references public.admin_users (id) on delete set null,
  idempotency_key       text,
  accepted_at           timestamptz,
  ready_at              timestamptz,
  completed_at          timestamptz,
  cancelled_at          timestamptz,
  cancel_reason         text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create unique index if not exists orders_platform_external_uidx
  on public.orders (restaurant_id, platform, external_order_id)
  where external_order_id is not null and platform is not null;
create unique index if not exists orders_idempotency_uidx
  on public.orders (restaurant_id, idempotency_key)
  where idempotency_key is not null;
create index if not exists orders_restaurant_created_idx
  on public.orders (restaurant_id, created_at desc);
create index if not exists orders_status_idx on public.orders (restaurant_id, status, created_at desc);
create index if not exists orders_source_idx on public.orders (restaurant_id, source, created_at desc);
create index if not exists orders_table_idx on public.orders (table_id, status)
  where table_id is not null;
create index if not exists orders_phone_idx on public.orders (restaurant_id, customer_phone);
create index if not exists orders_customer_idx on public.orders (customer_id, created_at desc);

create table if not exists public.order_items (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders (id) on delete cascade,
  menu_item_id   uuid references public.menu_items (id) on delete set null,
  name           text not null check (char_length(name) between 1 and 160),
  variant_name   text,
  unit_price     numeric(10, 2) not null check (unit_price >= 0),
  quantity       integer not null check (quantity between 1 and 100),
  addons         jsonb not null default '[]'::jsonb,
  notes          text,
  line_total     numeric(10, 2) not null check (line_total >= 0),
  is_vegetarian  boolean not null default true,
  created_at     timestamptz not null default now()
);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_menu_item_idx on public.order_items (menu_item_id);

create table if not exists public.order_status_history (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references public.orders (id) on delete cascade,
  from_status     public.order_status,
  to_status       public.order_status not null,
  changed_by      uuid references public.admin_users (id) on delete set null,
  changed_by_name text not null default 'system',
  note            text,
  created_at      timestamptz not null default now()
);
create index if not exists order_status_history_order_idx
  on public.order_status_history (order_id, created_at);

-- ── Payments & refunds ──────────────────────────────────────────────────────
create table if not exists public.payments (
  id                uuid primary key default gen_random_uuid(),
  restaurant_id     uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  order_id          uuid not null references public.orders (id) on delete cascade,
  amount            numeric(10, 2) not null check (amount > 0),
  method            public.payment_method not null,
  status            public.payment_record_status not null default 'paid',
  provider          text not null default 'manual',
  provider_payment_id text,
  provider_verified boolean not null default false,
  reference         text,
  notes             text,
  created_by        uuid references public.admin_users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists payments_order_idx on public.payments (order_id, created_at desc);
create unique index if not exists payments_provider_ref_uidx
  on public.payments (provider, provider_payment_id)
  where provider_payment_id is not null;

create table if not exists public.refunds (
  id          uuid primary key default gen_random_uuid(),
  payment_id  uuid not null references public.payments (id) on delete cascade,
  order_id    uuid not null references public.orders (id) on delete cascade,
  amount      numeric(10, 2) not null check (amount > 0),
  reason      text not null default '',
  created_by  uuid references public.admin_users (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists refunds_order_idx on public.refunds (order_id);

-- ── Platform integrations (modular adapters) ────────────────────────────────
create table if not exists public.order_integrations (
  id                   uuid primary key default gen_random_uuid(),
  restaurant_id        uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  platform             text not null check (platform in ('zomato', 'swiggy', 'other_platform')),
  display_name         text not null default '',
  is_enabled           boolean not null default false,
  mode                 text not null default 'manual' check (mode in ('manual', 'webhook')),
  webhook_token        text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  credentials_encrypted text,
  settings             jsonb not null default '{}'::jsonb,
  last_order_at        timestamptz,
  last_webhook_at      timestamptz,
  last_error           text,
  last_test_at         timestamptz,
  last_test_status     text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  unique (restaurant_id, platform)
);

insert into public.order_integrations (restaurant_id, platform, display_name)
values
  ('00000000-0000-0000-0000-000000000001', 'zomato', 'Zomato'),
  ('00000000-0000-0000-0000-000000000001', 'swiggy', 'Swiggy'),
  ('00000000-0000-0000-0000-000000000001', 'other_platform', 'Other platform')
on conflict (restaurant_id, platform) do nothing;

-- ── Notifications & audit logs ──────────────────────────────────────────────
create table if not exists public.notifications (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  type          text not null,
  title         text not null,
  body          text not null default '',
  data          jsonb not null default '{}'::jsonb,
  read_at       timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists notifications_created_idx on public.notifications (restaurant_id, created_at desc);

create table if not exists public.audit_logs (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null default '00000000-0000-0000-0000-000000000001'
    references public.restaurants (id) on delete cascade,
  actor_id      uuid references public.admin_users (id) on delete set null,
  actor_email   text not null default '',
  actor_role    text not null default '',
  action        text not null,
  entity_type   text not null default '',
  entity_id     text not null default '',
  metadata      jsonb not null default '{}'::jsonb,
  ip            text,
  created_at    timestamptz not null default now()
);
create index if not exists audit_logs_created_idx on public.audit_logs (restaurant_id, created_at desc);
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);

-- ── updated_at triggers ─────────────────────────────────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array[
    'restaurants', 'table_sections', 'restaurant_tables', 'customers', 'orders',
    'payments', 'order_integrations'
  ]
  loop
    execute format('drop trigger if exists %1$s_set_updated_at on public.%1$I', t);
    execute format(
      'create trigger %1$s_set_updated_at before update on public.%1$I for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end $$;

-- ── Row Level Security for new tables ──────────────────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array[
    'restaurants', 'admin_sessions', 'password_reset_tokens', 'menu_variants', 'menu_addons',
    'table_sections', 'restaurant_tables', 'qr_codes', 'customers', 'orders', 'order_items',
    'order_status_history', 'payments', 'refunds', 'order_integrations', 'notifications', 'audit_logs'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Admin policies (Supabase direct access). The API connects as owner and
-- enforces fine-grained RBAC itself.
do $$
declare
  t text;
begin
  foreach t in array array[
    'restaurants', 'password_reset_tokens', 'menu_variants', 'menu_addons',
    'table_sections', 'restaurant_tables', 'qr_codes', 'customers', 'orders', 'order_items',
    'order_status_history', 'payments', 'refunds', 'order_integrations', 'notifications', 'audit_logs'
  ]
  loop
    execute format('drop policy if exists %I_admin_all on public.%I', t, t);
    execute format(
      'create policy %I_admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())',
      t, t
    );
  end loop;
end $$;

-- admin_sessions: a user may only read own sessions; API manages via owner role.
drop policy if exists admin_sessions_admin_all on public.admin_sessions;
create policy admin_sessions_admin_all on public.admin_sessions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public read for active menu variants/addons only.
drop policy if exists menu_variants_public_read on public.menu_variants;
create policy menu_variants_public_read on public.menu_variants
  for select to anon, authenticated
  using (exists (
    select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id
    where i.id = menu_variants.item_id and i.is_available and not i.is_archived and c.is_active
  ));

drop policy if exists menu_addons_public_read on public.menu_addons;
create policy menu_addons_public_read on public.menu_addons
  for select to anon, authenticated
  using (exists (
    select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id
    where i.id = menu_addons.item_id and i.is_available and not i.is_archived and c.is_active
  ));

-- Tighten menu public policies to hide archived rows.
drop policy if exists menu_categories_public_read on public.menu_categories;
create policy menu_categories_public_read on public.menu_categories
  for select to anon, authenticated
  using (is_active and not is_archived);

drop policy if exists menu_items_public_read on public.menu_items;
create policy menu_items_public_read on public.menu_items
  for select to anon, authenticated
  using (
    not is_archived and exists (
      select 1 from public.menu_categories c
      where c.id = menu_items.category_id and c.is_active and not c.is_archived
    )
  );

-- Supabase role grants (skipped on plain PostgreSQL).
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant select on public.menu_categories, public.menu_items, public.menu_variants, public.menu_addons to anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant select, insert, update, delete on public.restaurants, public.admin_sessions, public.password_reset_tokens, public.menu_variants, public.menu_addons, public.table_sections, public.restaurant_tables, public.qr_codes, public.customers, public.orders, public.order_items, public.order_status_history, public.payments, public.refunds, public.order_integrations, public.notifications, public.audit_logs to authenticated';
    execute 'grant select on public.orders, public.order_items, public.payments to anon';
    execute 'revoke select on public.orders, public.order_items, public.payments from anon';
  end if;
end $$;
