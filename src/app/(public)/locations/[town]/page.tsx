import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { getCategories, getLocations, searchVenues } from "@/lib/queries/venues";

export const revalidate = 300;

type Props = { params: Promise<{ town: string }> };

async function load(town: string) {
  const locations = await getLocations();
  const location = locations.find((l) => l.slug === town);
  if (!location) return null;
  const { venues, total } = await searchVenues({ town, limit: 24 });
  // Only towns that actually have listings get a landing page (no thin pages).
  if (total === 0) return null;
  const categories = await getCategories();
  return { location, venues, total, categories };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { town } = await params;
  const data = await load(town);
  if (!data) return {};
  return {
    title: `Places to explore in ${data.location.name}`,
    description: `Browse ${data.total} hotels, venues, properties and more in ${data.location.name}, Zambia, with photos and virtual tours.`,
    alternates: { canonical: `/locations/${town}` },
  };
}

export default async function LocationPage({ params }: Props) {
  const { town } = await params;
  const data = await load(town);
  if (!data) notFound();
  const { location, venues, total, categories } = data;

  return (
    <main>
      <Container className="py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">{location.province ? `${location.province} Province` : "Location"}</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Places in {location.name}</h1>
        <p className="mt-4 text-muted">{total} {total === 1 ? "place" : "places"} listed</p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {venues.map((v) => (
            <ListingCard key={v.id} venue={v} />
          ))}
        </div>
        {total > venues.length && (
          <div className="mt-10 text-center">
            <Link href={`/discover?town=${town}`} className="inline-block rounded-sm border border-forest px-7 py-3 text-sm font-semibold text-forest hover:bg-forest hover:text-white">
              See all {total} in the directory
            </Link>
          </div>
        )}
        <div className="mt-14 flex flex-wrap gap-3 text-sm">
          <span className="text-muted">Browse by category:</span>
          {categories.map((c) => (
            <Link key={c.id} href={`/discover?category=${c.slug}&town=${town}`} className="rounded-sm border border-line px-3 py-1 hover:bg-sand">
              {c.name}
            </Link>
          ))}
        </div>
      </Container>
    </main>
  );
}
