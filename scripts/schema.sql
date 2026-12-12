create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  name text not null,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references users(id) on delete cascade,
  title text not null,
  description text not null,
  price numeric(10,2) not null check (price >= 0),
  cover_path text,
  preview_path text,
  file_path text not null,
  file_name text not null,
  file_size bigint,
  status text not null default 'active',
  created_at timestamptz not null default now()
);
create index if not exists products_seller_idx on products(seller_id);
create index if not exists products_created_idx on products(created_at desc);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  product_id uuid not null references products(id),
  buyer_id uuid not null references users(id),
  seller_id uuid not null references users(id),
  amount numeric(10,2) not null,
  method text not null,
  transfer_ref text not null,
  receipt_path text not null,
  status text not null default 'pending',
  payout_status text not null default 'unpaid',
  admin_note text,
  dispute_reason text,
  dispute_at timestamptz,
  confirmed_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists orders_buyer_idx on orders(buyer_id);
create index if not exists orders_seller_idx on orders(seller_id);
create index if not exists orders_status_idx on orders(status);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references orders(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  buyer_id uuid not null references users(id),
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);
create index if not exists reviews_product_idx on reviews(product_id);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null,
  body text,
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on notifications(user_id, created_at desc);

create table if not exists settings (
  key text primary key,
  value text
);

create table if not exists order_events (
  id bigserial primary key,
  order_id uuid not null references orders(id) on delete cascade,
  actor uuid,
  action text,
  note text,
  created_at timestamptz not null default now()
);

insert into settings (key, value) values
  ('pay_orange', '01220241424'),
  ('pay_instapay', '01220241424'),
  ('pay_name', 'أحمد بيومي')
on conflict (key) do nothing;

insert into storage.buckets (id, name, public) values ('aman-public', 'aman-public', true)
on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('aman-private', 'aman-private', false)
on conflict (id) do nothing;
