# Placeview (working brand name)

A 360° virtual tour and visual discovery directory for Zambia. Next.js (App Router) + TypeScript + Tailwind + Supabase.

**Start here: [docs/SETUP.md](docs/SETUP.md)** covers Supabase setup, creating the first admin, Vercel deployment and how to add listings.

## What is built

- Public site: homepage, directory (`/discover`) with database-backed filters, listing pages with click-to-load tours, category and location pages, services pages, quote form, about, contact
- Admin (`/admin`): sign-in, dashboard, listing editor (details, category fields, facilities, photo upload and reorder, tour settings, preview, publish), enquiries and quote inbox, category/town/facility management
- Private listings: hidden from the directory and shared only by revocable links (`/view/[token]`) with optional expiry, hidden contact details and view counts
- SEO: metadata, Open Graph, canonical URLs, sitemap, robots, JSON-LD
- Database: migrations with Row Level Security in `supabase/migrations`

## Change the brand

Edit `src/config/site.ts` (name, contact, social) and the colour tokens at the top of `src/app/globals.css`.

## Not done yet

Phase 5 testing against a live Supabase project (forms, filters, uploads, RLS and mobile checks). Nothing has been run against a real database yet.
