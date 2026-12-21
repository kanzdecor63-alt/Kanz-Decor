-- Kanz Decor Supabase schema
-- Run this entire file in Supabase Dashboard -> SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'customer' check (role in ('admin','staff','customer')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Home & Gifts',
  description text not null default '',
  image_url text,
  images text[] not null default '{}',
  is_best_seller boolean not null default false,
  price numeric(12,2) check (price is null or price >= 0),
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  product_name text,
  subject text,
  message text not null,
  status text not null default 'New' check (status in ('New','Contacted','Resolved')),
  admin_notes text,
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category);
create index if not exists products_visible_idx on public.products(visible);
create index if not exists enquiries_created_at_idx on public.enquiries(created_at desc);
create index if not exists enquiries_status_idx on public.enquiries(status);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.enquiries enable row level security;

-- Security-definer helpers avoid recursive RLS lookups on the profiles table.
create or replace function public.is_team_member()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','staff')) $$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- Profile: a signed-in user can read their own profile; admins can read all profiles.
drop policy if exists "profile read self or admin" on public.profiles;
create policy "profile read self or admin" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());

-- Public can see visible products. Authenticated team can manage products.
drop policy if exists "public reads visible products" on public.products;
create policy "public reads visible products" on public.products for select to anon, authenticated
using (visible = true or public.is_team_member());
drop policy if exists "team inserts products" on public.products;
create policy "team inserts products" on public.products for insert to authenticated
with check (public.is_team_member());
drop policy if exists "team updates products" on public.products;
create policy "team updates products" on public.products for update to authenticated
using (public.is_team_member())
with check (public.is_team_member());
drop policy if exists "admins delete products" on public.products;
create policy "admins delete products" on public.products for delete to authenticated
using (public.is_admin());

-- Anyone can submit a website enquiry; only authorised team can read/update/delete.
drop policy if exists "public submits website enquiries" on public.enquiries;
create policy "public submits website enquiries" on public.enquiries for insert to anon, authenticated
with check (length(trim(name)) > 0 and length(trim(message)) > 0);
drop policy if exists "team reads enquiries" on public.enquiries;
create policy "team reads enquiries" on public.enquiries for select to authenticated
using (public.is_team_member());
drop policy if exists "team updates enquiries" on public.enquiries;
create policy "team updates enquiries" on public.enquiries for update to authenticated
using (public.is_team_member())
with check (public.is_team_member());
drop policy if exists "admins delete enquiries" on public.enquiries;
create policy "admins delete enquiries" on public.enquiries for delete to authenticated
using (public.is_admin());

-- Automatically create a profile whenever Supabase Auth creates a user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name',''), 'customer')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- IMPORTANT: create your first admin via Supabase Auth, then run this query
-- after replacing the email. Only do this for an account you control:
-- update public.profiles set role = 'admin' where email = 'you@yourdomain.com';

-- Customer accounts, cart and wishlist: also run supabase/customer-accounts.sql
