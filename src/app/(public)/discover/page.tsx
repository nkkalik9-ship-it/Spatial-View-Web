import type { Metadata } from "next";
import Link from "next/link";
import { SearchX, LayoutGrid, Map, SlidersHorizontal, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { DiscoverMap } from "@/components/directory/DiscoverMap";
import { FilterPanel } from "@/components/directory/FilterPanel";
import { ListingCard } from "@/components/directory/ListingCard";
import { SavedChip } from "@/components/directory/SavedChip";
import { SavedListingsView } from "@/components/directory/SavedListingsView";
import { filtersToQuery, parseFilters } from "@/lib/filters";
import { PAGE_SIZE, getAmenities, getCategories, getLocations, searchVenues } from "@/lib/queries/venues";

export const metadata: Metadata = {
  title: "Discover 360° Places",
  description: "Search and filter hotels, venues, properties, campuses and galleries across Zambia.",
  alternates: { canonical: "/discover" },
};

export default async function DiscoverPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = parseFilters(await searchParams);
  const [categories, locations, amenities, { venues, total }] = await Promise.all([
    getCategories(),
    getLocations(),
    getAmenities(),
    searchVenues(filters),
  ]);
  const hasMore = !filters.saved && venues.length < total;
  const nextLimit = (filters.limit ?? PAGE_SIZE) + PAGE_SIZE;
  const isMap = filters.view === "map";
  const gridHref = `/discover${filtersToQuery(filters, { view: "grid" })}`;
  const mapHref = `/discover${filtersToQuery(filters, { view: "map" })}`;
  const viewOnly = isMap ? { view: "map" as const } : {};

  return (
    <main className="min-h-screen bg-[#F8F9FA] pb-16">
      {/* Sub-Header & Horizontal Filter Bar */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <Container className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Left: Result count & status */}
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#28282B]">
                {filters.saved ? "Saved Places" : `${total.toLocaleString()} Virtual Tours & Places`}
              </h1>
              <p className="text-xs text-[#6B7280]">
                {filters.saved
                  ? "Your bookmarked venues and virtual tours on this device"
                  : "Explore high-resolution spatial models and photographs across Zambia"}
              </p>
            </div>

            {/* Right: View mode switchers (Apple segmented control style) */}
            <div className="flex items-center gap-1 rounded-[10px] border border-[#E5E7EB] bg-[#F8F9FA] p-1 text-xs font-semibold text-[#6B7280]">
              <Link
                href={gridHref}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 py-1.5 transition-all duration-100 active:scale-[0.97] ${
                  !isMap ? "bg-white text-[#28282B] shadow-xs" : "hover:text-[#28282B]"
                }`}
              >
                <LayoutGrid size={14} /> Grid
              </Link>
              <Link
                href={mapHref}
                className={`flex min-h-[36px] items-center gap-1.5 rounded-[8px] px-3 py-1.5 transition-all duration-100 active:scale-[0.97] ${
                  isMap ? "bg-white text-[#28282B] shadow-xs" : "hover:text-[#28282B]"
                }`}
              >
                <Map size={14} /> Map View
              </Link>
            </div>
          </div>

          {/* Quick Filter Chips (Pill Row) */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none [-webkit-overflow-scrolling:touch]">
            <Link
              href={`/discover${filtersToQuery({}, viewOnly)}`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 font-bold transition-all duration-100 active:scale-[0.97] ${
                !filters.category && !filters.tour && !filters.saved
                  ? "bg-[#1DB954] text-white shadow-xs"
                  : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]"
              }`}
            >
              All Tours
            </Link>

            <Link
              href={`/discover${filtersToQuery({ tour: true }, viewOnly)}`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 font-bold transition-all duration-100 active:scale-[0.97] ${
                filters.tour && !filters.saved
                  ? "bg-[#1DB954] text-white shadow-xs"
                  : "border border-[#E5E7EB] bg-white text-[#28282B] hover:bg-[#F3F4F6]"
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <Sparkles size={12} className={filters.tour && !filters.saved ? "text-white" : "text-[#1DB954]"} /> 360° VR Ready
              </span>
            </Link>

            <SavedChip active={!!filters.saved} href={`/discover${filtersToQuery({ saved: true }, viewOnly)}`} />

            {categories.map((c) => {
              const active = filters.category === c.slug && !filters.saved;
              return (
                <Link
                  key={c.id}
                  href={`/discover${filtersToQuery({ category: c.slug }, viewOnly)}`}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 font-medium transition-all duration-100 active:scale-[0.97] ${
                    active
                      ? "bg-[#1DB954] font-bold text-white shadow-xs"
                      : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]"
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Main Content Workspace */}
      <Container className="py-8">
        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* Filters Sidebar */}
          <aside>
            <details className="group lg:hidden" open={false}>
              <summary className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E5E7EB] bg-white px-4 py-3 text-xs font-bold text-[#28282B] shadow-xs">
                <span className="flex items-center gap-2">
                  <SlidersHorizontal size={15} /> Filter Parameters
                </span>
                <span className="text-xs text-[#6B7280]">Tap to expand</span>
              </summary>
              <div className="mt-3">
                <FilterPanel categories={categories} locations={locations} amenities={amenities} filters={filters} />
              </div>
            </details>
            <div className="hidden lg:block lg:sticky lg:top-20">
              <FilterPanel categories={categories} locations={locations} amenities={amenities} filters={filters} />
            </div>
          </aside>

          {/* Directory Listings Feed */}
          <section aria-live="polite">
            {filters.saved ? (
              <SavedListingsView view={isMap ? "map" : "grid"} />
            ) : venues.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E5E7EB] bg-white px-6 py-20 text-center shadow-xs">
                <SearchX className="mx-auto text-[#9CA3AF]" size={36} />
                <h2 className="mt-4 text-xl font-bold text-[#28282B]">No virtual tours match your search</h2>
                <p className="mt-1.5 text-xs text-[#6B7280]">
                  Try adjusting filters, clearing your search keyword, or selecting &ldquo;All Tours&rdquo;.
                </p>
                <Link
                  href="/discover"
                  className="mt-6 inline-flex min-h-[44px] items-center rounded-[10px] bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
                >
                  Reset All Filters
                </Link>
              </div>
            ) : (
              <>
                {isMap ? (
                  <DiscoverMap venues={venues} />
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {venues.map((v, i) => (
                      <ListingCard key={v.id} venue={v} priority={i < 3} />
                    ))}
                  </div>
                )}
                {hasMore && (
                  <div className="mt-12 text-center">
                    <Link
                      href={`/discover${filtersToQuery(filters, { limit: nextLimit })}`}
                      scroll={false}
                      className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#E5E7EB] bg-white px-8 py-3 text-xs font-bold text-[#28282B] shadow-xs transition-all duration-100 hover:bg-[#F3F4F6] active:scale-[0.97]"
                    >
                      Load More Tours
                    </Link>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </Container>
    </main>
  );
}
