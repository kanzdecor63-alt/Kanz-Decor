-- Kanz Decor: multiple product images + Best Seller flag
-- Run once in Supabase Dashboard -> SQL Editor (safe to run again).

alter table public.products add column if not exists images text[] not null default '{}';
alter table public.products add column if not exists is_best_seller boolean not null default false;

create index if not exists products_best_seller_idx on public.products(is_best_seller) where is_best_seller;

-- Existing products: use their current cover image as the first gallery image.
update public.products set images = array[image_url]
where image_url is not null and cardinality(images) = 0;

-- Make the new columns visible to the API immediately.
notify pgrst, 'reload schema';
