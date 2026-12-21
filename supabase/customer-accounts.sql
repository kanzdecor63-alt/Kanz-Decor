-- Kanz Decor: customer accounts, cart and wishlist
-- Run this ONCE in Supabase Dashboard -> SQL Editor BEFORE you publish the customer login / sign-up.
-- Safe to run again.

-- 1) SECURITY: customers must never become staff.
--    The old sign-up trigger gave every new user the role 'staff'. New users are now 'customer'.
--    Staff/admin accounts are still created by the admin "create-staff" function (it sets the role explicitly).
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin','staff','customer'));
alter table public.profiles alter column role set default 'customer';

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

-- 2) Cart and wishlist (each customer can only see and change their own rows).
create table if not exists public.customer_cart (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_key text not null,
  qty integer not null default 1 check (qty between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_key)
);
create table if not exists public.customer_wishlist (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_key text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_key)
);

alter table public.customer_cart enable row level security;
alter table public.customer_wishlist enable row level security;

drop policy if exists "own cart" on public.customer_cart;
create policy "own cart" on public.customer_cart for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own wishlist" on public.customer_wishlist;
create policy "own wishlist" on public.customer_wishlist for all to authenticated
using (user_id = auth.uid()) with check (user_id = auth.uid());

notify pgrst, 'reload schema';
