-- Vela & Petal — Complete Supabase PostgreSQL Schema
-- Run this inside the Supabase SQL Editor to provision all tables.

create extension if not exists "pgcrypto";

-- 1. Products (Candles, Bouquets, Gift Combos)
create table if not exists products (
  id text primary key,
  slug text unique not null,
  name text not null,
  kind text not null check (kind in ('candle', 'bouquet', 'combo', 'table-decor')),
  category text not null,
  tags jsonb not null default '[]'::jsonb,
  occasions jsonb not null default '[]'::jsonb,
  short_description text not null,
  description text not null,
  base_price integer not null,
  compare_at_price integer,
  images jsonb not null default '[]'::jsonb,
  popular boolean not null default false,
  is_new boolean not null default false,
  in_stock boolean not null default true,
  variants jsonb not null default '[]'::jsonb,
  scents jsonb default '[]'::jsonb,
  colors jsonb default '[]'::jsonb,
  flower_types jsonb default '[]'::jsonb,
  ingredients_or_flowers jsonb not null default '[]'::jsonb,
  burn_time_or_freshness text not null default '',
  care_tips jsonb not null default '[]'::jsonb,
  rating numeric(2,1) not null default 4.9,
  review_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_kind on products (kind);
create index if not exists idx_products_slug on products (slug);

-- 2. Reviews
create table if not exists reviews (
  id text primary key,
  product_slug text,
  author_name text not null,
  city text not null default 'Surat',
  rating integer not null check (rating between 1 and 5),
  title text not null,
  comment text not null,
  photo_url text,
  occasion text,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product_slug on reviews (product_slug);

-- 3. Orders
create table if not exists orders (
  id text primary key,
  order_number text unique not null,
  visitor_id text,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  pincode text not null,
  area text,
  delivery_date text not null,
  delivery_slot text not null,
  gift_message text,
  hide_price_on_invoice boolean not null default false,
  send_as_surprise boolean not null default false,
  payment_method text not null check (payment_method in ('razorpay', 'cod')),
  payment_status text not null check (payment_status in ('paid', 'pending', 'failed')),
  razorpay_order_id text,
  razorpay_payment_id text,
  coupon_code text,
  subtotal integer not null,
  discount integer not null default 0,
  delivery_fee integer not null default 0,
  total integer not null,
  status text not null default 'Received' check (status in ('Received', 'Preparing', 'Out for delivery', 'Delivered', 'Cancelled')),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_phone on orders (phone);
create index if not exists idx_orders_order_number on orders (order_number);

-- 4. Custom Order Requests
create table if not exists custom_requests (
  id text primary key,
  name text not null,
  phone text not null,
  occasion text not null,
  product_type text not null,
  budget text not null,
  delivery_date text not null,
  scent text,
  color text,
  jar_style text,
  label_text text,
  flowers text,
  reference_image_url text,
  notes text,
  status text not null default 'New' check (status in ('New', 'Quoted', 'Confirmed', 'Completed')),
  created_at timestamptz not null default now()
);

-- 5. Coupons
create table if not exists coupons (
  code text primary key,
  discount_type text not null check (discount_type in ('percent', 'flat')),
  value integer not null,
  min_order integer not null default 0,
  description text not null default '',
  active boolean not null default true
);

-- 6. Delivery Pincodes
create table if not exists pincodes (
  pincode text primary key,
  area text not null,
  city text not null default 'Surat',
  distance_km numeric(4,1) not null default 5,
  same_day_eligible boolean not null default true,
  extra_fee integer not null default 0,
  active boolean not null default true
);

-- 7. Blocked Delivery Dates
create table if not exists blocked_dates (
  date text primary key,
  reason text not null
);

-- Basic Row Level Security
alter table products enable row level security;
alter table reviews enable row level security;
alter table coupons enable row level security;
alter table pincodes enable row level security;
alter table blocked_dates enable row level security;

create policy "Public read products" on products for select using (true);
create policy "Public read approved reviews" on reviews for select using (approved = true);
create policy "Public read active coupons" on coupons for select using (active = true);
create policy "Public read active pincodes" on pincodes for select using (active = true);
create policy "Public read blocked dates" on blocked_dates for select using (true);
