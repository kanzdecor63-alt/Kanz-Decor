# Kanz Decor Website + Admin Dashboard

A combined Kanz Decor project: the uploaded luxury storefront is served at `/`, and the protected admin dashboard is served at `/admin`. Both use the same Supabase project. The storefront reads visible products from Supabase and submits website enquiries to the dashboard.

## Included

- Public storefront at `/` using the uploaded Kanz Decor homepage design
- Admin dashboard at `/admin` with dashboard overview and recent enquiries
- Product catalogue management (categories, description, image upload, optional price, visibility)
- Enquiry list, search, status updates, and details
- Team page and server-side team account creation
- Supabase SQL schema with Row Level Security (RLS)
- Starter catalogue based on the Kanz Decor HTML you provided

## 1. Requirements

- Node.js 20+ recommended
- A Supabase project
- Supabase CLI for deploying the Edge Function (optional until you need to create staff logins)

## 2. Install and run

```bash
npm install
npm run dev
```

The included `.env.local` is prefilled with the Supabase project URL and public publishable key previously provided. It is excluded from Git by `.gitignore`. The public key is intended for browser use; never place a service-role or secret key in a `VITE_` variable.

## 3. Create database tables

1. Open your Supabase project dashboard.
2. Go to **SQL Editor** → **New query**.
3. Copy and run `supabase/schema.sql`.
4. In Supabase **Authentication → Users**, create your first admin user with an email and password.
5. In SQL Editor, promote that account by running (replace the email):
   ```sql
   update public.profiles set role = 'admin' where email = 'you@yourdomain.com';
   ```
6. Sign in to the local admin app using that account.

**Important:** run the schema before creating the first Auth user so the profile trigger can create the profile automatically. If you already created the user, run the schema, then create/upsert the profile and promote the account:
```sql
insert into public.profiles (id,email,full_name,role)
select id,email,coalesce(raw_user_meta_data->>'full_name','Admin'),'admin'
from auth.users where email='you@yourdomain.com'
on conflict (id) do update set role='admin', email=excluded.email;
```

## 4. Deploy server-side team account creation

The browser does not create Auth users directly. The `create-staff` Edge Function checks that the caller is an admin and uses the service-role key only on the server.

Install/login to the Supabase CLI, then from this project folder:
```bash
supabase login
supabase link --project-ref sxnssvqrpfltotiswwfw
supabase functions deploy create-staff
```

Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge Functions. If your project requires explicit function secrets, configure them in Supabase dashboard/CLI. Never add the service-role key to `.env.local`.

## 5. Storefront + enquiry integration

The public storefront at `/` reads visible rows from `public.products`. If the table is empty or the request fails, it shows the embedded sample collection. Product edits made in the admin dashboard appear on the storefront after refresh. The contact form submits to `public.enquiries`, which the dashboard can read after an authorised team member signs in. The form uses these fields:
```js
const { error } = await supabase.from('enquiries').insert({
  name, email, phone, product_name, message
})
```
The public RLS policy allows inserts only when name and message are non-empty. Only signed-in team members can read or update enquiries. WhatsApp conversations are external to the site and are not recorded in this database.

## 6. Product images (upload)

The admin **Add / Edit product** dialog has an image uploader (click or drag & drop; JPG, PNG, WebP). Images are resized to max 1600px, converted to WebP, stored in the Supabase Storage bucket `product-images`, and the public URL is saved in `products.image_url`. Replacing or deleting a product also removes the old file.

One-time setup: run `supabase/storage-product-images.sql` in Supabase **SQL Editor** (creates the bucket and policies: public read, team-only upload/delete). Pasting an external URL is still available under "Or paste an image URL instead".

## 6b. Import catalogue with photos

`public/seed/` holds 104 optimised product photos and `manifest.json` (from your catalogue PDFs). In **Admin → Products**, click **Import catalogue with photos** (signed in as team member, after running the storage SQL). It uploads each photo to Supabase Storage and creates the product:

- 11 Kanz Decor products (hand-painted / carved wood) go **live**.
- 93 reference items (65 lacquer items, 28 Valentine's / Halloween / Christmas trend items) are added as **hidden drafts**. Review, rename, add your own photo/price and switch to Visible when ready.
- Existing products with the same name get the photo attached instead of being duplicated, so it is safe to click again.

## 6c. Storefront pages, gallery and Best Sellers

Routes: `/` home, `/shop` (all products with search, category, price, best-seller filters and sorting), `/product/:id` (photo gallery, description, price, "You may also like"), `/admin`.

Home page order: Hero → **Best Sellers** (up to 4, hidden until at least one product is marked) → **Our Products** (8 latest, 4 per row, 2 rows) with "See all products" → Contact.

One-time database update: run `supabase/products-gallery-bestseller.sql` in Supabase SQL Editor. It adds `images` (up to 4 photos per product) and `is_best_seller`. In Admin → Products use the star icon (or the checkbox in Edit) to mark Best Sellers, and **Edit** to upload up to 4 photos; the first photo is the cover.

Because the storefront now uses real page URLs, your host needs SPA fallback so `/shop` and `/product/...` open `index.html`. A Netlify `public/_redirects` and a Vercel `vercel.json` are included.

Set your real WhatsApp number in `src/store/config.js` (`WHATSAPP_NUMBER`).

## 6d. About, Contact and Compare pages

Nav: Home · Shop · About · Compare · Contact (the old "Collections" menu was replaced by Compare; categories are filtered inside Shop).

- `/about` — story, values and live category cards. The text is general starter copy: edit it in `src/store/About.jsx`.
- `/contact` — WhatsApp card, optional email / phone / address / hours, and the enquiry form (saved to the `enquiries` table). Fill `CONTACT` in `src/store/config.js`; empty values are hidden.
- `/compare` — side-by-side table for up to 4 products (price, category, best seller, photos, description). Customers add products with **+ Compare** on any product card or product page; the choice is remembered in their browser, and the nav shows a count badge.

## 6e. Customer accounts, profile, cart, wishlist, Customers in admin

**Run `supabase/customer-setup.sql` once in the Supabase SQL Editor before customers use the site** (it replaces the older customer-accounts.sql and customer-profile.sql and is safe to run again). It makes new sign-ups `customer` (never staff), adds mobile and address to profiles, creates the cart and wishlist tables, repairs accounts that have no profile, and lets admin/staff see Admin -> Customers.

- `/account`: log in, create account (name, mobile, email, address, password, confirm password), forgot password, edit profile. The account is logged in right after it is created.
- Cart (`/cart`) and wishlist (`/wishlist`) work for guests (saved in the browser) and sync to the account after login. **Send enquiry on WhatsApp** needs login and sends every product, quantity, name, phone and address; the enquiry is also saved in Admin -> Enquiries.
- Login pop-up: at checkout (required) and after viewing 3 different products (can be closed, returns after 24 hours; change the number 3 in `src/store/ProductPage.jsx`).
- Supabase -> Authentication -> Providers -> Email: turn OFF **Confirm email** for instant login after sign-up (with it ON, Supabase must send an email, and its free mail service allows only a few emails per hour). Make sure "Allow new users to sign up" is ON. Under URL Configuration add your site URL and `http://localhost:5173`.
- The public footer does not link to the admin: open `/admin` directly. Footer details: fill `CONTACT` and `SOCIAL` in `src/store/config.js`.

## 7. Build

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` folder to your static host. Configure SPA fallback so routes such as `/admin` serve `index.html`. The database and Edge Function remain hosted by Supabase. Set the real WhatsApp business number in `src/Storefront.jsx` by replacing the placeholder `919999999999` before launch.

## Security notes

- The public publishable/anon key is designed to be used in the browser, but RLS policies are essential.
- The service-role key bypasses RLS and must remain server-side.
- The schema gives staff product insert/update permissions and enquiry read/update permissions; only admins can delete products/enquiries and create team accounts.
- Review policies and add rate limiting / CAPTCHA to the public enquiry form before production launch.
