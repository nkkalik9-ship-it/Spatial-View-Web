import Link from "next/link";
import type { Amenity, Category, DirectoryFilters, Location } from "@/lib/types";

/** GET form: every control maps to a real database filter in searchVenues(). */
export function FilterPanel({
  categories,
  locations,
  amenities,
  filters,
}: {
  categories: Category[];
  locations: Location[];
  amenities: Amenity[];
  filters: DirectoryFilters;
}) {
  const input = "w-full rounded-sm border border-line bg-paper px-3 py-2.5 text-sm focus:border-forest focus:outline-none";
  const label = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted";
  return (
    <form action="/discover" method="get" className="space-y-5">
      <div>
        <label className={label} htmlFor="f-q">
          Keyword
        </label>
        <input id="f-q" name="q" defaultValue={filters.q} placeholder="Name or keyword" className={input} />
      </div>
      <div>
        <label className={label} htmlFor="f-cat">
          Category
        </label>
        <select id="f-cat" name="category" defaultValue={filters.category ?? ""} className={input}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="f-town">
          Location
        </label>
        <select id="f-town" name="town" defaultValue={filters.town ?? ""} className={input}>
          <option value="">Anywhere in Zambia</option>
          {locations.map((l) => (
            <option key={l.id} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="f-guests">
          Guests (at least)
        </label>
        <input
          id="f-guests"
          name="guests"
          type="number"
          min={1}
          inputMode="numeric"
          defaultValue={filters.guests}
          placeholder="e.g. 100"
          className={input}
        />
      </div>
      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" name="tour" value="1" defaultChecked={filters.tour} className="h-4 w-4 accent-[#24402f]" />
        Has a virtual tour
      </label>
      {amenities.length > 0 && (
        <fieldset>
          <legend className={label}>Facilities</legend>
          <div className="grid grid-cols-1 gap-2">
            {amenities.map((a) => (
              <label key={a.id} className="flex items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="amenity"
                  value={a.slug}
                  defaultChecked={filters.amenities?.includes(a.slug)}
                  className="h-4 w-4 accent-[#24402f]"
                />
                {a.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div>
        <label className={label} htmlFor="f-sort">
          Sort by
        </label>
        <select id="f-sort" name="sort" defaultValue={filters.sort ?? "featured"} className={input}>
          <option value="featured">Featured</option>
          <option value="recent">Recently added</option>
          <option value="alphabetical">A to Z</option>
        </select>
      </div>
      <div className="flex gap-3">
        <button type="submit" className="flex-1 rounded-sm bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">
          Apply filters
        </button>
        <Link href="/discover" className="rounded-sm border border-line px-4 py-2.5 text-sm hover:bg-sand">
          Reset
        </Link>
      </div>
    </form>
  );
}
