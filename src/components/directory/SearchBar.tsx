import { Search, MapPin, Grid } from "lucide-react";
import type { Category, Location } from "@/lib/types";

export function SearchBar({
  categories,
  locations,
  defaults,
  variant = "hero",
}: {
  categories: Category[];
  locations: Location[];
  defaults?: { q?: string; category?: string; town?: string };
  variant?: "hero" | "inline";
}) {
  return (
    <form
      action="/discover"
      method="get"
      role="search"
      className="flex flex-col gap-2 rounded-2xl border border-[#E5E7EB] bg-white p-2.5 shadow-xl sm:flex-row sm:items-center sm:gap-2"
    >
      {/* Search Input */}
      <div className="flex flex-1 items-center gap-2.5 rounded-xl bg-[#F8F9FA] px-3.5 py-2.5">
        <Search size={18} className="shrink-0 text-[#6B7280]" />
        <input
          name="q"
          defaultValue={defaults?.q}
          placeholder="Search museums, hotels, properties, landmarks…"
          className="w-full bg-transparent text-sm font-medium text-[#28282B] placeholder:text-[#9CA3AF] focus:outline-none"
        />
      </div>

      {/* Category Dropdown */}
      <div className="flex items-center gap-2 rounded-xl bg-[#F8F9FA] px-3.5 py-2.5 sm:w-48">
        <Grid size={16} className="shrink-0 text-[#6B7280]" />
        <select
          name="category"
          defaultValue={defaults?.category ?? ""}
          className="w-full bg-transparent text-xs font-semibold text-[#28282B] focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Location Dropdown */}
      <div className="flex items-center gap-2 rounded-xl bg-[#F8F9FA] px-3.5 py-2.5 sm:w-48">
        <MapPin size={16} className="shrink-0 text-[#6B7280]" />
        <select
          name="town"
          defaultValue={defaults?.town ?? ""}
          className="w-full bg-transparent text-xs font-semibold text-[#28282B] focus:outline-none"
        >
          <option value="">Anywhere in Zambia</option>
          {locations.map((l) => (
            <option key={l.id} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
      </div>

      {/* Search Action */}
      <button
        type="submit"
        className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1DB954] px-6 text-sm font-bold text-white shadow-sm transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
      >
        <Search size={16} />
        <span>Search</span>
      </button>
    </form>
  );
}
