import type { DirectoryFilters } from "@/lib/types";
import { PAGE_SIZE } from "@/lib/queries/venues";

type Raw = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Parse and sanitise URL search params into typed filters. Anything invalid is ignored. */
export function parseFilters(sp: Raw): DirectoryFilters {
  const slug = /^[a-z0-9-]{1,60}$/;
  const category = first(sp.category);
  const town = first(sp.town);
  const guests = Number(first(sp.guests));
  const sort = first(sp.sort);
  const limit = Number(first(sp.limit));
  const amenityRaw = sp.amenity === undefined ? [] : Array.isArray(sp.amenity) ? sp.amenity : [sp.amenity];

  return {
    q: first(sp.q)?.trim().slice(0, 80) || undefined,
    category: category && slug.test(category) ? category : undefined,
    town: town && slug.test(town) ? town : undefined,
    tour: first(sp.tour) === "1",
    saved: first(sp.saved) === "1",
    view: first(sp.view) === "map" ? "map" : "grid",
    guests: Number.isFinite(guests) && guests > 0 ? Math.floor(guests) : undefined,
    amenities: amenityRaw.filter((a) => slug.test(a)).slice(0, 10),
    sort: sort === "recent" || sort === "alphabetical" ? sort : "featured",
    limit: Number.isFinite(limit) && limit >= PAGE_SIZE ? Math.min(limit, 96) : PAGE_SIZE,
  };
}

/** Build a /discover URL from filters (used by the Load more link). */
export function filtersToQuery(f: DirectoryFilters, overrides: Partial<DirectoryFilters> = {}): string {
  const m = { ...f, ...overrides };
  const p = new URLSearchParams();
  if (m.q) p.set("q", m.q);
  if (m.category) p.set("category", m.category);
  if (m.town) p.set("town", m.town);
  if (m.tour) p.set("tour", "1");
  if (m.saved) p.set("saved", "1");
  if (m.view === "map") p.set("view", "map");
  if (m.guests) p.set("guests", String(m.guests));
  m.amenities?.forEach((a) => p.append("amenity", a));
  if (m.sort && m.sort !== "featured") p.set("sort", m.sort);
  if (m.limit && m.limit > PAGE_SIZE) p.set("limit", String(m.limit));
  const s = p.toString();
  return s ? `?${s}` : "";
}
