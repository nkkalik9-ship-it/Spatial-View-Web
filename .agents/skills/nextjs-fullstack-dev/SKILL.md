---
name: nextjs-fullstack-dev
description: Architecture, server actions, server components (RSC), route handlers, Supabase SSR authentication, database security (RLS), and SEO patterns for modern Next.js applications.
---

# Next.js & Supabase Full-Stack Engineering Guide

This skill provides patterns and architectural best practices for modern Next.js App Router applications integrated with Supabase.

## 1. React Server Components (RSC) vs Client Components
- **Server Components by Default:** Fetch data, read cookies, verify auth sessions, and compute layouts in Server Components (`async function Page()`).
- **Client Components Leaf Isolation:** Only push `"use client"` down to interactive leaf nodes (e.g., interactive forms, filter dropdowns, image galleries, audio/video controls).
- **No Waterfalls:** Run independent queries in parallel using `Promise.all([queryA(), queryB()])`.

## 2. Server Actions & Mutations
- **Validation:** Always validate incoming form submissions using robust schemas (e.g. Zod) on the server before database persistence.
- **Cache Revalidation:** Use `revalidatePath` or `revalidateTag` immediately following successful mutations to update stale cached views.
- **Progressive Enhancement:** Design forms to work with native FormData and React 19 hooks (`useActionState`, `useTransition`) for smooth optimistic and pending states.

## 3. Supabase SSR & Security Architecture
- **Row Level Security (RLS):** Never rely solely on client-side restrictions. Always enforce RLS policies in the database for all public and authenticated roles.
- **Role Verification:** For admin boundaries, verify role access in server code using `requireAdmin()` before executing queries or mutating data.
- **Secure Token Lookups:** For private unlisted sharing, use database-level secure procedures (e.g. `SECURITY DEFINER` functions) that enforce expiration, revocation, and validation checks.

## 4. Metadata, Open Graph & SEO
- **Dynamic Metadata:** Export `generateMetadata()` on dynamic routes (`/places/[slug]`, `/categories/[slug]`) to deliver rich Open Graph titles, descriptions, and canonical URLs.
- **Structured Data:** Embed JSON-LD microdata (`Schema.org/LodgingBusiness`, `LocalBusiness`) with escaped characters to enhance search engine snippet presentation.
- **Sitemap & Robots:** Maintain dynamic `sitemap.ts` and `robots.ts` ensuring private share routes (`/view/`) and administrative endpoints are barred from web crawlers.
