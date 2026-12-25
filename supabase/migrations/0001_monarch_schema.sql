-- MONARCH STUDIO — Complete Supabase PostgreSQL Schema & RLS Migration
-- Migration: 0001_monarch_schema.sql

create extension if not exists "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================
create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled');
create type public.payment_status as enum ('demo_unpaid', 'pending', 'paid', 'failed', 'refunded');
create type public.stock_movement_type as enum ('restock', 'sale', 'return', 'adjustment');

-- ============================================================================
-- PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  role public.user_role not null default 'customer',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- COLLECTIONS
-- ============================================================================
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  subtitle text,
  description text,
  hero_image text not null,
  season text not null,
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- PRODUCTS
-- ============================================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text not null unique,
  name text not null,
  subtitle text,
  description text not null,
  category text not null,
  price_cents int not null check (price_cents >= 0),
  compare_at_cents int check (compare_at_cents is null or compare_at_cents >= 0),
  currency text not null default 'USD',
  is_new_arrival boolean not null default false,
  is_featured boolean not null default false,
  is_concept_item boolean not null default true,
  has_3d_viewer boolean not null default false,
  model_preset text,
  material text not null,
  fit_notes text,
  care_notes text,
  origin text,
  tags text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null,
  is_primary boolean not null default false,
  sort_order int not null default 0
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  size text not null,
  color_name text not null,
  color_hex text not null,
  price_override_cents int,
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  low_stock_threshold int not null default 3,
  active boolean not null default true,
  unique (product_id, size, color_name)
);

create table if not exists public.collection_products (
  collection_id uuid not null references public.collections(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  sort_order int not null default 0,
  primary key (collection_id, product_id)
);

-- ============================================================================
-- CART & WISHLIST
-- ============================================================================
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  quantity int not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, variant_id)
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (wishlist_id, product_id)
);

-- ============================================================================
-- ADDRESSES
-- ============================================================================
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Primary',
  full_name text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text,
  postal_code text not null,
  country text not null,
  phone text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ORDERS
-- ============================================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_reference text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  email text not null,
  status public.order_status not null default 'pending',
  payment_status public.payment_status not null default 'demo_unpaid',
  stripe_session_id text unique,
  shipping_method text not null,
  shipping_address jsonb not null,
  subtotal_cents int not null check (subtotal_cents >= 0),
  shipping_cents int not null check (shipping_cents >= 0),
  tax_cents int not null default 0 check (tax_cents >= 0),
  total_cents int not null check (total_cents >= 0),
  currency text not null default 'USD',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_label text not null,
  unit_price_cents int not null check (unit_price_cents >= 0),
  quantity int not null check (quantity > 0),
  image_url text
);

-- ============================================================================
-- INVENTORY MOVEMENTS
-- ============================================================================
create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  movement_type public.stock_movement_type not null,
  quantity_delta int not null,
  reason text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- EDITORIAL: CAMPAIGNS, JOURNAL, CONTACT
-- ============================================================================
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  season text not null,
  tagline text,
  summary text not null,
  body_sections jsonb not null default '[]',
  hero_image text not null,
  gallery jsonb not null default '[]',
  photographer text,
  location text,
  published boolean not null default true,
  published_at timestamptz not null default now()
);

create table if not exists public.journal_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  excerpt text not null,
  content jsonb not null default '[]',
  cover_image text not null,
  author text not null,
  read_time_minutes int not null default 4,
  published boolean not null default true,
  published_at timestamptz not null default now()
);

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- HELPER FUNCTION FOR ADMIN CHECK
-- ============================================================================
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile & wishlist on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;

  insert into public.wishlists (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.collection_products enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.campaigns enable row level security;
alter table public.journal_articles enable row level security;
alter table public.contact_submissions enable row level security;

-- Public catalogue read policies
create policy "Public read active collections" on public.collections for select using (true);
create policy "Public read active products" on public.products for select using (active = true or public.is_admin());
create policy "Public read product images" on public.product_images for select using (true);
create policy "Public read active variants" on public.product_variants for select using (active = true or public.is_admin());
create policy "Public read collection links" on public.collection_products for select using (true);
create policy "Public read published campaigns" on public.campaigns for select using (published = true or public.is_admin());
create policy "Public read published journal" on public.journal_articles for select using (published = true or public.is_admin());

-- Admin full write policies on catalogue & editorial
create policy "Admin manage collections" on public.collections for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage product images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage collection links" on public.collection_products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage campaigns" on public.campaigns for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage journal" on public.journal_articles for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage inventory movements" on public.inventory_movements for all using (public.is_admin()) with check (public.is_admin());

-- Profiles
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
create policy "Admin manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Cart items
create policy "Users manage own cart" on public.cart_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Wishlists
create policy "Users view own wishlist" on public.wishlists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own wishlist items" on public.wishlist_items for all
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()));

-- Addresses
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Orders
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Users insert own orders" on public.orders for insert with check (auth.uid() = user_id or user_id is null);
create policy "Admin manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());

create policy "Users view own order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "Insert order items for own order" on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or o.user_id is null)));

-- Contact submissions: anyone can insert, only admin can read/manage
create policy "Public submit contact" on public.contact_submissions for insert with check (true);
create policy "Admin read contact" on public.contact_submissions for all using (public.is_admin()) with check (public.is_admin());
