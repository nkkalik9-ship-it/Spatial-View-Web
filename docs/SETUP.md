# Setup, first admin and deployment

## 1. Create the Supabase project (hosted)

1. Sign in at supabase.com and create a new project. Pick a European region (London or Frankfurt) as the closest to Zambia.
2. Save the database password somewhere safe.
3. Open **SQL Editor** and run these files in order (paste each file's contents, then Run):
   1. `supabase/migrations/0001_schema.sql`
   2. `supabase/migrations/0002_rls.sql`
   3. `supabase/migrations/0003_private_status.sql` (run this one **on its own**, then continue)
   4. `supabase/migrations/0004_private_shares.sql`
   5. `supabase/seed.sql` (towns, categories, facilities, plus 3 DEMO venues for development)

   Already set up before private listings existed? Just run `0003`, then `0004`. Nothing else needs to change.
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

## 7. Private listings (share by link)

Use this when a customer wants only certain people to see their listing. A private listing never appears in the directory, search, categories, towns, the sitemap or Google.

1. Open the listing, then in **step 4 (Visibility)** press **Make private**. It needs a name, category and at least one photo or a virtual tour. A town and featured photo are not required.
2. In **step 5 (Private sharing)** press **Create link**. Optionally name who it is for (only you see this), set an expiry date, and tick **Hide contact details** if you are just showing a client their own draft.
3. Use **Copy link** or **Send on WhatsApp**. Give each person their own link: you can **Revoke** one without affecting the others. Revoking takes effect immediately, and **Restore** switches it back on.
4. You can see how many times each link was opened and when it was last opened. Link-preview fetches (such as WhatsApp showing a preview) are not counted.
5. If you later press **Publish publicly**, links you already sent keep working. **Archive** or **Move to draft** switches them off.

What the visitor sees: the full listing page (photos, click-to-load tour, details, directions and contact buttons) with a minimal header and no links into the rest of the site. A wrong, revoked or expired link shows "This link is no longer available".

What to tell customers: it is an "anyone with the link can view" system, like an unlisted video, not a login. Photos have unguessable addresses but are still fetchable by anyone who has one, and the Kuula address is visible to a technically curious viewer, so set the tour to private or unlisted inside Kuula too if that matters.

## Security notes

- Every admin page and action checks the admin session on the server, and the database enforces the same rule with Row Level Security.
- Visitors can only read published listings. They can submit enquiries and quote requests, nothing else.
- Photos are served from a public bucket. File names are unguessable and the bucket cannot be listed by visitors (migration `0004` removes that), but anyone who has a photo's address can open it, so only upload images you are happy to share.
- Private listings are invisible to the public API: visitors can only fetch one through a valid share token, via a database function that rejects wrong, revoked and expired tokens.
- The enquiry and quote forms use a hidden honeypot field to stop simple bots. If spam becomes a problem, add Cloudflare Turnstile.
