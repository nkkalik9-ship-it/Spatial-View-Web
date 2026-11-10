# Placeview (working brand name)

A 360° virtual tour and visual discovery directory for Zambia. Next.js (App Router) + TypeScript + Tailwind + Supabase.

Status: Phases 2 and 3 are done (database, public site). The admin panel (Phase 4) is the next piece.

## Run it locally

1. Create a Supabase project.
2. In the Supabase SQL editor run, in order: `supabase/migrations/0001_schema.sql`, `supabase/migrations/0002_rls.sql`, then `supabase/seed.sql` (Part 2 of the seed is demo data: delete it before launch with `delete from venues where is_demo;`).
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key (Project Settings, API).
4. `npm install` then `npm run dev` and open http://localhost:3000.

## Change the brand

Edit `src/config/site.ts` (name, contact details, social links) and the colour tokens at the top of `src/app/globals.css`.
Replace the placeholder phone, email and WhatsApp number in `site.ts` before launch.

## What is built

- Homepage, directory (`/discover`) with database-backed search, category, town, guests, tour, facilities and sort filters, plus "Load more"
- Listing pages (`/places/[slug]`) with gallery, click-to-load tour, category details, pricing, directions link, WhatsApp and enquiry form
- Category and location landing pages (location pages only exist for towns that have listings)
- Services pages, packages, portfolio and quote form (saved to Supabase)
- Sitemap, robots, Open Graph metadata, canonical URLs, JSON-LD

## Not built yet

Admin panel (login, listing editor, media upload, enquiries inbox), Vercel deployment guide, first-admin guide.
