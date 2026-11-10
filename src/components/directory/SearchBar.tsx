import { Search } from "lucide-react";
import type { Category, Location } from "@/lib/types";

/** Plain GET form: works without JavaScript and produces shareable /discover URLs. */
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
  const field =
    "w-full bg-transparent px-4 py-3.5 text-sm text-ink placeholder:text-muted focus:outline-none";
  return (
    <form
      action="/discover"
      method="get"
      role="search"
      className={`grid gap-px overflow-hidden rounded-sm bg-line md:grid-cols-[1.6fr_1fr_1fr_auto] ${
        variant === "hero" ? "shadow-xl" : "border border-line"
      }`}
    >
      <label className="bg-paper">
        <span className="sr-only">Search by name or keyword</span>
        <input name="q" defaultValue={defaults?.q} placeholder="Search venues, hotels, properties…" className={field} />
      </label>
      <label className="bg-paper">
        <span className="sr-only">Category</span>
        <select name="category" defaultValue={defaults?.category ?? ""} className={field}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="bg-paper">
        <span className="sr-only">Location</span>
        <select name="town" defaultValue={defaults?.town ?? ""} className={field}>
          <option value="">Anywhere in Zambia</option>
          {locations.map((l) => (
            <option key={l.id} value={l.slug}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="flex items-center justify-center gap-2 bg-forest px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
      >
        <Search size={16} /> Search
      </button>
    </form>
  );
}
