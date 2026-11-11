# Setup, first admin and deployment

## 1. Create the Supabase project (hosted)

1. Sign in at supabase.com and create a new project. Pick a European region (London or Frankfurt) as the closest to Zambia.
2. Save the database password somewhere safe.
3. Open **SQL Editor** and run these files in order (paste each file's contents, then Run):
   1. `supabase/migrations/0001_schema.sql`
   2. `supabase/migrations/0002_rls.sql`
   3. `supabase/seed.sql` (towns, categories, facilities, plus 3 DEMO venues for development)
4. Open **Project Settings, API** and copy the **Project URL** and the **anon public** key.

## 2. Run it on your computer

```
npm install
cp .env.example .env.local      # then fill in the URL and anon key
npm run dev
```

Open http://localhost:3000. The three demo venues should appear.

## 3. Create the first administrator

There is no public sign-up, so the first admin is created by hand, once.

1. In Supabase go to **Authentication, Users, Add user, Create new user**. Enter your email and a strong password, and tick **Auto Confirm User**.
2. In **SQL Editor** run (use your own email):

```sql
insert into admin_users (auth_user_id, email)
select id, email from auth.users where email = 'you@example.com';
```

3. Go to **Authentication, Sign In / Providers, Email** and turn **off** "Allow new users to sign up". This is what keeps strangers from creating accounts.
4. Open http://localhost:3000/admin/login and sign in.

To add a second admin later, repeat steps 1 and 2 with their email.
Having a Supabase account is not enough to enter the admin area: the person must also be in `admin_users`.

## 4. Deploy to Vercel

1. Put the project in a GitHub repository (`.env.local` is ignored by git, so your keys stay private).
2. At vercel.com choose **Add New, Project** and import the repository. Vercel detects Next.js automatically.
3. Add these **Environment Variables** before the first deploy:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your live address, for example `https://yourdomain.com`; use the `.vercel.app` address at first)
4. Deploy. When you add your own domain in Vercel, update `NEXT_PUBLIC_SITE_URL` and redeploy.
5. In Supabase, **Authentication, URL Configuration**, set the Site URL to your live address.
6. Never add the service-role key to Vercel's `NEXT_PUBLIC_` variables. The app does not need it.

## 5. Before you go live

- [ ] Replace the placeholder phone, email, WhatsApp number and social links in `src/config/site.ts`.
- [ ] Set the brand name in `src/config/site.ts` and the colours in `src/app/globals.css`.
- [ ] Delete the demo venues: `delete from venues where is_demo;`
- [ ] Add at least a few real listings with real photos.
- [ ] Submit `https://yourdomain.com/sitemap.xml` in Google Search Console.
- [ ] Send yourself a test enquiry and a test quote request and check they appear in the admin.

## 6. Adding and managing listings

1. **Listings, Add a listing.** Enter the name, choose the category and town, and write a short description (shown on cards).
2. Fill in contact details. WhatsApp can be typed as `0971234567`. It is saved in international form automatically.
3. Add pricing only where you have confirmed it. Fill in the **Category details** that appear (rooms, bedrooms, seating and so on).
4. Press **Save and continue to photos.** Upload photos. They are shrunk and converted to WebP before upload. The first photo becomes the featured image. Use the arrows to reorder and the star to change the featured photo.
5. **Virtual tour:** choose the tour type, paste the link, and choose a preview image.
   - Kuula: paste the share link (`https://kuula.co/...`).
   - Google Street View: only Google's embed links display inside the page; ordinary share links open in a new tab.
   - Other: any https link.
6. **Preview and publish.** Check the preview, then press Publish. Publishing needs a name, category, town and featured photo.
7. **Unpublish** returns a listing to draft. **Archive** hides it but keeps it. **Delete** removes it and its photos for good.
8. **Categories & towns** lets you add towns and facilities. A new town gets a public landing page automatically once it has a published listing.

Enquiries and quote requests arrive under **Enquiries**. Mark them new, contacted or closed.

## Security notes

- Every admin page and action checks the admin session on the server, and the database enforces the same rule with Row Level Security.
- Visitors can only read published listings. They can submit enquiries and quote requests, nothing else.
- Photos are public once uploaded, so only upload images you are happy to publish.
- The enquiry and quote forms use a hidden honeypot field to stop simple bots. If spam becomes a problem, add Cloudflare Turnstile.
