-- Kanz Decor: product image uploads (Supabase Storage)
-- Run this once in Supabase Dashboard -> SQL Editor (after schema.sql).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

-- Anyone can view product images (storefront is public).
drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images" on storage.objects for select to anon, authenticated
using (bucket_id = 'product-images');

-- Only signed-in team members (admin/staff) can upload, replace or delete product images.
drop policy if exists "team uploads product images" on storage.objects;
create policy "team uploads product images" on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and public.is_team_member());

drop policy if exists "team updates product images" on storage.objects;
create policy "team updates product images" on storage.objects for update to authenticated
using (bucket_id = 'product-images' and public.is_team_member())
with check (bucket_id = 'product-images' and public.is_team_member());

drop policy if exists "team deletes product images" on storage.objects;
create policy "team deletes product images" on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and public.is_team_member());
