import { createPublicClient } from "@/lib/supabase/public";
import type { Amenity, Category, DirectoryFilters, Location, Venue, VenueDetail } from "@/lib/types";

const CARD_SELECT = `
  id, name, slug, short_description, address, latitude, longitude, price_from, price_to, currency,
  capacity_min, capacity_max, featured_image, tour_type, tour_url, tour_preview_image,
  tour_available, featured, verified, is_demo, published_at,
  category:categories(name, slug, detail_schema),
  location:locations(name, slug)
`;

export const PAGE_SIZE = 12;

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await createPublicClient().from("categories").select("*").order("display_order");
  if (error) throw error;
  return data ?? [];
}

export async function getLocations(): Promise<Location[]> {
  const { data, error } = await createPublicClient().from("locations").select("*").order("display_order");
  if (error) throw error;
  return data ?? [];
}

export async function getAmenities(): Promise<Amenity[]> {
  const { data, error } = await createPublicClient().from("amenities").select("id, name, slug").order("name");
  if (error) throw error;
  return data ?? [];
}

/** Escape characters that have special meaning inside a PostgREST ilike filter. */
function cleanTerm(term: string) {
  return term.replace(/[%_,()\\]/g, " ").trim().slice(0, 80);
}

export async function searchVenues(f: DirectoryFilters): Promise<{ venues: Venue[]; total: number }> {
  const db = createPublicClient();
  const limit = Math.min(Math.max(f.limit ?? PAGE_SIZE, 1), 96);

  // Resolve slugs to ids so filtering happens in the database.
  let categoryIds: string[] | null = null;
  if (f.category) {
    const { data: cat } = await db.from("categories").select("id").eq("slug", f.category).maybeSingle();
    if (!cat) return { venues: [], total: 0 };
    const { data: kids } = await db.from("categories").select("id").eq("parent_id", cat.id);
    categoryIds = [cat.id, ...(kids ?? []).map((k) => k.id)];
  }

  let locationId: string | null = null;
  if (f.town) {
    const { data: loc } = await db.from("locations").select("id").eq("slug", f.town).maybeSingle();
    if (!loc) return { venues: [], total: 0 };
    locationId = loc.id;
  }

  // Venues must have ALL selected amenities: intersect the id sets.
  let amenityVenueIds: string[] | null = null;
  if (f.amenities?.length) {
    const { data: am } = await db.from("amenities").select("id").in("slug", f.amenities);
    const amenityIds = (am ?? []).map((a) => a.id);
    if (amenityIds.length !== f.amenities.length) return { venues: [], total: 0 };
    const { data: links } = await db
      .from("venue_amenities")
      .select("venue_id, amenity_id")
      .in("amenity_id", amenityIds);
    const counts = new Map<string, number>();
    (links ?? []).forEach((l) => counts.set(l.venue_id, (counts.get(l.venue_id) ?? 0) + 1));
    amenityVenueIds = [...counts.entries()].filter(([, n]) => n === amenityIds.length).map(([id]) => id);
    if (!amenityVenueIds.length) return { venues: [], total: 0 };
  }

  let query = db.from("venues").select(CARD_SELECT, { count: "exact" });

  if (categoryIds) query = query.in("category_id", categoryIds);
  if (locationId) query = query.eq("location_id", locationId);
  if (f.tour) query = query.eq("tour_available", true);
  if (f.guests) query = query.gte("capacity_max", f.guests);
  if (amenityVenueIds) query = query.in("id", amenityVenueIds);
  if (f.q) {
    const t = cleanTerm(f.q);
    if (t) query = query.or(`name.ilike.%${t}%,short_description.ilike.%${t}%,description.ilike.%${t}%`);
  }

  switch (f.sort) {
    case "recent":
      query = query.order("published_at", { ascending: false, nullsFirst: false });
      break;
    case "alphabetical":
      query = query.order("name", { ascending: true });
      break;
    default:
      query = query.order("featured", { ascending: false }).order("published_at", { ascending: false, nullsFirst: false });
  }

  const { data, count, error } = await query.range(0, limit - 1);
  if (error) throw error;
  return { venues: (data ?? []) as unknown as Venue[], total: count ?? 0 };
}

export async function getFeaturedVenues(limit = 6): Promise<Venue[]> {
  const { data, error } = await createPublicClient()
    .from("venues")
    .select(CARD_SELECT)
    .eq("featured", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as unknown as Venue[];
}

export async function getVenueBySlug(slug: string): Promise<VenueDetail | null> {
  const { data, error } = await createPublicClient()
    .from("venues")
    .select(
      `*, category:categories(name, slug, detail_schema), location:locations(name, slug),
       venue_media(id, media_url, media_type, caption, alt_text, display_order, is_featured),
       venue_amenities(amenity:amenities(id, name, slug))`
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const venue = data as unknown as VenueDetail;
  venue.venue_media = [...(venue.venue_media ?? [])].sort((a, b) => a.display_order - b.display_order);
  return venue;
}

export async function getRelatedVenues(venue: Venue, limit = 3): Promise<Venue[]> {
  const db = createPublicClient();
  const { data: row } = await db.from("venues").select("category_id, location_id").eq("slug", venue.slug).maybeSingle();
  if (!row) return [];
  const { data } = await db
    .from("venues")
    .select(CARD_SELECT)
    .eq("category_id", row.category_id)
    .neq("id", venue.id)
    .order("featured", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as Venue[];
}

export async function getLocationCounts(): Promise<Record<string, number>> {
  const { data } = await createPublicClient().from("venues").select("location:locations(slug)");
  const counts: Record<string, number> = {};
  (data ?? []).forEach((v) => {
    const loc = v.location as unknown as { slug: string } | null;
    if (loc) counts[loc.slug] = (counts[loc.slug] ?? 0) + 1;
  });
  return counts;
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const { data } = await createPublicClient().from("venues").select("category:categories(slug)");
  const counts: Record<string, number> = {};
  (data ?? []).forEach((v) => {
    const c = v.category as unknown as { slug: string } | null;
    if (c) counts[c.slug] = (counts[c.slug] ?? 0) + 1;
  });
  return counts;
}

export type SiteCovers = {
  hero: string | null;
  categories: Record<string, string>;
  locations: Record<string, string>;
  overrides: {
    hero: boolean;
    categories: Record<string, boolean>;
    locations: Record<string, boolean>;
  };
};

async function listCoverFolder(folder: string): Promise<Record<string, string>> {
  const db = createPublicClient();
  const { data } = await db.storage.from("venue-media").list(folder, {
    limit: 200,
    sortBy: { column: "created_at", order: "desc" },
  });
  const map: Record<string, string> = {};
  for (const file of data ?? []) {
    const sep = file.name.indexOf("--");
    if (sep <= 0) continue;
    const key = file.name.slice(0, sep);
    if (!map[key]) {
      map[key] = db.storage.from("venue-media").getPublicUrl(`${folder}/${file.name}`).data.publicUrl;
    }
  }
  return map;
}

/**
 * Cover photos for the homepage hero, categories, and towns.
 * Admin-uploaded covers in Storage take priority; any slot without a custom cover falls back
 * to a published listing's featured photo (or designed SVG artwork in the UI).
 */
export async function getCovers(): Promise<SiteCovers> {
  const [heroFiles, categoryFiles, locationFiles, { data }] = await Promise.all([
    listCoverFolder("covers"),
    listCoverFolder("covers/categories"),
    listCoverFolder("covers/locations"),
    createPublicClient()
      .from("venues")
      .select("featured_image, category:categories(slug), location:locations(slug)")
      .not("featured_image", "is", null)
      .order("featured", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(200),
  ]);

  const categories: Record<string, string> = { ...categoryFiles };
  const locations: Record<string, string> = { ...locationFiles };
  const overrideCategories: Record<string, boolean> = {};
  const overrideLocations: Record<string, boolean> = {};
  Object.keys(categoryFiles).forEach((k) => { overrideCategories[k] = true; });
  Object.keys(locationFiles).forEach((k) => { overrideLocations[k] = true; });

  (data ?? []).forEach((v) => {
    const c = v.category as unknown as { slug: string } | null;
    const l = v.location as unknown as { slug: string } | null;
    if (v.featured_image && c && !categories[c.slug]) categories[c.slug] = v.featured_image;
    if (v.featured_image && l && !locations[l.slug]) locations[l.slug] = v.featured_image;
  });

  return {
    hero: heroFiles.hero ?? null,
    categories,
    locations,
    overrides: {
      hero: !!heroFiles.hero,
      categories: overrideCategories,
      locations: overrideLocations,
    },
  };
}
