import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { FilterPanel } from "@/components/directory/FilterPanel";
import { ListingCard } from "@/components/directory/ListingCard";
import { filtersToQuery, parseFilters } from "@/lib/filters";
import { PAGE_SIZE, getAmenities, getCategories, getLocations, searchVenues } from "@/lib/queries/venues";

export const metadata: Metadata = {
  title: "Discover places",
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
  const hasMore = venues.length < total;
  const nextLimit = (filters.limit ?? PAGE_SIZE) + PAGE_SIZE;

  return (
    <main>
        <Container className="py-12">
          <h1 className="font-display text-4xl sm:text-5xl">Discover places</h1>
          <p className="mt-3 text-muted">
            {total} {total === 1 ? "place" : "places"} found
          </p>

          <div className="mt-10 grid gap-10 lg:grid-cols-[280px_1fr]">
            <aside>
              <details className="group lg:hidden" open={false}>
                <summary className="cursor-pointer rounded-sm border border-line bg-paper px-4 py-3 text-sm font-semibold">
                  Filters
                </summary>
                <div className="mt-4">
                  <FilterPanel categories={categories} locations={locations} amenities={amenities} filters={filters} />
                </div>
              </details>
              <div className="hidden lg:block">
                <FilterPanel categories={categories} locations={locations} amenities={amenities} filters={filters} />
              </div>
            </aside>

            <section aria-live="polite">
              {venues.length === 0 ? (
                <div className="rounded-sm border border-dashed border-line bg-paper px-6 py-16 text-center">
                  <SearchX className="mx-auto text-muted" size={32} />
                  <h2 className="font-display mt-4 text-2xl">No places match your search</h2>
                  <p className="mt-2 text-sm text-muted">Try removing a filter or searching a different keyword.</p>
                  <Link href="/discover" className="mt-6 inline-block rounded-sm bg-forest px-5 py-2.5 text-sm font-semibold text-white">
                    Clear all filters
                  </Link>
                </div>
              ) : (
                <>
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {venues.map((v, i) => (
                      <ListingCard key={v.id} venue={v} priority={i < 3} />
                    ))}
                  </div>
                  {hasMore && (
                    <div className="mt-10 text-center">
                      <Link
                        href={`/discover${filtersToQuery(filters, { limit: nextLimit })}`}
                        scroll={false}
                        className="inline-block rounded-sm border border-forest px-7 py-3 text-sm font-semibold text-forest hover:bg-forest hover:text-white"
                      >
                        Load more places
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
