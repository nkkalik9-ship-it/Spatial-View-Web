---
name: web-performance
description: Web performance optimization strategies, Core Web Vitals (LCP, INP, CLS), client-side data minimization, bundle optimization, caching, media processing, and lazy loading for fast experiences on high-latency/mobile connections.
---

# Web Performance & Core Web Vitals Guide

This skill guides high-performance frontend engineering, asset budgeting, and network optimization, particularly under mobile and bandwidth-constrained network conditions.

## 1. Core Web Vitals (CWV) Targets
- **Largest Contentful Paint (LCP) < 2.5s:**
  - Prioritize above-the-fold hero imagery with `priority` and correct `sizes` attribute.
  - Defer heavy third-party scripts, embedded maps, and virtual tour iframes until after initial interaction or click-to-load.
  - Self-host and preload critical web fonts using CSS `font-display: swap`.
- **Interaction to Next Paint (INP) < 200ms:**
  - Keep main thread execution chunks under 50ms.
  - Offload heavy operations (e.g. image downsampling, canvas resizing, compression) to Web Workers or background asynchronous micro-tasks.
  - Use React 19 `useTransition` or `startTransition` for non-urgent UI updates to keep typing and button clicks responsive.
- **Cumulative Layout Shift (CLS) < 0.1:**
  - Explicitly define `aspect-ratio` or `width`/`height` on all image containers, video players, and dynamic banners.
  - Reserve space for async components, listings, and embeds using placeholder skeleton cards with matched dimensions.

## 2. Media & Asset Strategy
- **Client-Side Image Optimization:**
  - Convert and resize images to modern compressed formats (e.g. WebP / AVIF) client-side before uploading to object storage.
  - Limit maximum pixel dimension (e.g. max edge 2000px) and compress with quality target ~80-82% to dramatically cut mobile upload time.
- **Click-to-Load Embeds:**
  - Never auto-load heavy embeds (Kuula 360°, Google Maps, YouTube, Matterport).
  - Use lightweight preview poster images with an on-demand button that replaces the preview with an iframe only when the user requests it.
- **Font Optimization:**
  - Subsetting font characters (e.g., Latin subset).
  - Use variable fonts (`Inter`, `Fraunces`) to replace multiple individual font weight files.

## 3. Network & Caching Best Practices
- **Route Segment & Data Revalidation:**
  - Leverage Incremental Static Regeneration (ISR) / Next.js `revalidate` cache intervals for semi-static directory and listing data.
  - Cache immutable static assets aggressively (`Cache-Control: public, max-age=31536000, immutable`).
- **Data Fetch Minimization:**
  - Avoid fetching unbounded datasets. Enforce server-side pagination with reasonable page limits (12 to 24 items).
  - Restrict query columns to only fields needed for the given view (avoid `SELECT *` on collection pages).

## 4. Performance Audit Checklist
- [ ] No un-sized images or layout-shifting dynamic inserts above the fold.
- [ ] Heavy 360°/map iframes are deferred behind click-to-load triggers.
- [ ] Large uploads are downscaled and converted to WebP before transmission.
- [ ] Server responses use HTTP caching and compression (Brotli/Gzip).
