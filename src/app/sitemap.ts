import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { createPublicClient } from "@/lib/supabase/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = createPublicClient();
  const [{ data: venues }, { data: categories }, { data: locs }] = await Promise.all([
    db.from("venues").select("slug, updated_at, category_id, location:locations(slug)"),
    db.from("categories").select("id, slug"),
    db.from("locations").select("slug"),
  ]);

  const base = site.url.replace(/\/$/, "");
  const now = new Date();
  const staticPaths = ["", "/discover", "/services", "/services/street-view", "/services/portfolio", "/services/packages", "/services/quote", "/about", "/contact"];

  const usedCategories = new Set((venues ?? []).map((v) => v.category_id));
  const usedTowns = new Set((venues ?? []).map((v) => (v.location as unknown as { slug: string } | null)?.slug).filter(Boolean));

  return [
    ...staticPaths.map((p) => ({ url: `${base}${p}`, lastModified: now })),
    // Only categories and towns that actually have listings (no thin pages).
    ...(categories ?? []).filter((c) => usedCategories.has(c.id)).map((c) => ({ url: `${base}/categories/${c.slug}`, lastModified: now })),
    ...(locs ?? []).filter((l) => usedTowns.has(l.slug)).map((l) => ({ url: `${base}/locations/${l.slug}`, lastModified: now })),
    ...(venues ?? []).map((v) => ({ url: `${base}/places/${v.slug}`, lastModified: new Date(v.updated_at) })),
  ];
}
