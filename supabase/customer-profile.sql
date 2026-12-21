-- Kanz Decor: customer profile (mobile + address) and the admin "Customers" list
-- Run ONCE in Supabase Dashboard -> SQL Editor (after customer-accounts.sql). Safe to run again.

-- 1) New profile fields
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists address text;

-- 2) New sign-ups copy name / mobile / address from the sign-up form into the profile.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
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
  return new;
end;
$$;

-- 3) When a customer edits their profile on the website, keep the profile row in sync.
--    (Customers can not write to the profiles table directly, so they can never change their own role.)
create or replace function public.sync_profile_from_auth()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  update public.profiles set
    email = new.email,
    full_name = coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), full_name),
    phone = coalesce(nullif(new.raw_user_meta_data->>'phone', ''), phone),
    address = coalesce(nullif(new.raw_user_meta_data->>'address', ''), address)
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
after update of email, raw_user_meta_data on auth.users
for each row execute function public.sync_profile_from_auth();

-- 4) Fill the new fields for customers who already registered.
update public.profiles p set
  phone = coalesce(p.phone, nullif(u.raw_user_meta_data->>'phone', '')),
  address = coalesce(p.address, nullif(u.raw_user_meta_data->>'address', '')),
  full_name = coalesce(nullif(p.full_name, ''), u.raw_user_meta_data->>'full_name', '')
from auth.users u where u.id = p.id;

-- 5) Admin and staff can see every customer in the admin dashboard.
drop policy if exists "team reads customers" on public.profiles;
create policy "team reads customers" on public.profiles for select to authenticated
using (public.is_team_member() and role = 'customer');

notify pgrst, 'reload schema';
