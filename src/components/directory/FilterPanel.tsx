import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { Amenity, Category, DirectoryFilters, Location } from "@/lib/types";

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
  const input =
    "w-full rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-xs font-medium text-[#28282B] focus:border-[#1DB954] focus:bg-white focus:outline-none";
  const label = "mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6B7280]";

  return (
    <form action="/discover" method="get" className="space-y-5 rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      {filters.view === "map" && <input type="hidden" name="view" value="map" />}
      <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
        <h2 className="text-sm font-bold text-[#28282B]">Filters</h2>
        <Link href="/discover" className="text-xs font-medium text-[#6B7280] hover:text-[#1DB954]">
          Reset all
        </Link>
      </div>

      <div>
        <label className={label} htmlFor="f-q">
          Search keyword
        </label>
        <input id="f-q" name="q" defaultValue={filters.q} placeholder="e.g. Lodge, Pool, Lusaka" className={input} />
      </div>

      <div>
        <label className={label} htmlFor="f-cat">
          Category
        </label>
        <select id="f-cat" name="category" defaultValue={filters.category ?? ""} className={input}>
          <option value="">All Categories</option>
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
          <option value="">All Locations</option>
          {locations.map((l) => (
            <option key={l.id} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={label} htmlFor="f-guests">
          Min Guests
        </label>
        <input
          id="f-guests"
          name="guests"
          type="number"
          min={1}
          inputMode="numeric"
          defaultValue={filters.guests}
          placeholder="e.g. 50"
          className={input}
        />
      </div>

      {/* Virtual Tour Toggle Highlight */}
      <div className="rounded-lg border border-[#1DB954]/20 bg-[#1DB954]/5 p-3">
        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-[#28282B]">
          <input
            type="checkbox"
            name="tour"
            value="1"
            defaultChecked={filters.tour}
            className="h-4 w-4 rounded accent-[#1DB954]"
          />
          <span className="flex items-center gap-1.5">
            <Sparkles size={13} className="text-[#1DB954]" /> Has 360° Virtual Tour
          </span>
        </label>
      </div>

      {amenities.length > 0 && (
        <fieldset>
          <legend className={label}>Facilities</legend>
          <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
            {amenities.map((a) => (
              <label key={a.id} className="flex cursor-pointer items-center gap-2 text-xs text-[#4B5563] hover:text-[#28282B]">
                <input
                  type="checkbox"
                  name="amenity"
                  value={a.slug}
                  defaultChecked={filters.amenities?.includes(a.slug)}
                  className="h-3.5 w-3.5 rounded accent-[#1DB954]"
                />
                <span>{a.name}</span>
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
          <option value="featured">Featured first</option>
          <option value="recent">Recently added</option>
          <option value="alphabetical">Alphabetical</option>
        </select>
      </div>

      <button
        type="submit"
        className="min-h-[44px] w-full rounded-[10px] bg-[#1DB954] py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
      >
        Apply Filters
      </button>
    </form>
  );
}
