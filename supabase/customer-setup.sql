-- Kanz Decor: customer accounts (one file, run ONCE, safe to run again)
-- Supabase Dashboard -> SQL Editor -> New query -> paste everything -> Run.
-- This replaces customer-accounts.sql and customer-profile.sql. Running it fixes
-- "Database error saving new user" and lets customers sign up, shop and show in Admin -> Customers.

-- 1) Customers are never staff. New sign-ups get the role 'customer'.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('admin','staff','customer'));
alter table public.profiles alter column role set default 'customer';

-- 2) Mobile number and address on the profile.
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists address text;

-- 3) Sign-up trigger. It can never block a customer from creating an account:
--    if saving the profile row fails for any reason, the account is still created.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  begin
    insert into public.profiles (id, email, full_name, phone, address, role)
    values (
      new.id, new.email,
      coalesce(new.raw_user_meta_data->>'full_name', ''),
      nullif(new.raw_user_meta_data->>'phone', ''),
      nullif(new.raw_user_meta_data->>'address', ''),
      'customer'
    )
    on conflict (id) do update set email = excluded.email;
  exception when others then
    raise warning 'handle_new_user: could not save profile for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 4) When a customer edits their profile on the website, keep the profile row in sync.
--    (Customers can not write to the profiles table directly, so they can never change their own role.)
create or replace function public.sync_profile_from_auth()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  begin
    update public.profiles set
      email = new.email,
      full_name = coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), full_name),
      phone = coalesce(nullif(new.raw_user_meta_data->>'phone', ''), phone),
      address = coalesce(nullif(new.raw_user_meta_data->>'address', ''), address)
    where id = new.id;
  exception when others then
    raise warning 'sync_profile_from_auth failed for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
after update of email, raw_user_meta_data on auth.users
for each row execute function public.sync_profile_from_auth();

-- 5) Repair: create a profile for every account that does not have one yet, and fill missing details.
insert into public.profiles (id, email, full_name, phone, address, role)
select u.id, u.email, coalesce(u.raw_user_meta_data->>'full_name', ''),
       nullif(u.raw_user_meta_data->>'phone', ''), nullif(u.raw_user_meta_data->>'address', ''), 'customer'
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

update public.profiles p set
  phone = coalesce(p.phone, nullif(u.raw_user_meta_data->>'phone', '')),
  address = coalesce(p.address, nullif(u.raw_user_meta_data->>'address', '')),
  full_name = coalesce(nullif(p.full_name, ''), u.raw_user_meta_data->>'full_name', '')
from auth.users u where u.id = p.id;

-- 6) Admin and staff can see every customer in Admin -> Customers.
drop policy if exists "team reads customers" on public.profiles;
create policy "team reads customers" on public.profiles for select to authenticated
using (public.is_team_member() and role = 'customer');

-- 7) Cart and wishlist (each customer sees only their own rows).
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

-- Check: this should list your customers and show role = customer
-- select email, role, phone from public.profiles order by created_at desc limit 20;
