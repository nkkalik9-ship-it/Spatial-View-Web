import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { getCategories, getLocations, searchVenues } from "@/lib/queries/venues";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const { venues, total } = await searchVenues({ category: slug, limit: 24 });
  const locations = await getLocations();
  return { category, venues, total, locations };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return {};
  const { category, total } = data;
  return {
    title: `${category.name} in Zambia`,
    description: category.description ?? `Explore ${category.name.toLowerCase()} across Zambia.`,
    alternates: { canonical: `/categories/${slug}` },
    // Don't ask search engines to index a category page that has no listings yet.
    robots: total === 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { category, venues, total, locations } = data;

  return (
    <main>
      <Container className="py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Category</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">{category.name}</h1>
        {category.description && <p className="mt-4 max-w-2xl text-lg text-muted">{category.description}</p>}

        {venues.length > 0 ? (
          <>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {venues.map((v) => (
                <ListingCard key={v.id} venue={v} />
              ))}
            </div>
            {total > venues.length && (
              <div className="mt-10 text-center">
                <Link href={`/discover?category=${slug}`} className="inline-block rounded-sm border border-forest px-7 py-3 text-sm font-semibold text-forest hover:bg-forest hover:text-white">
                  See all {total} in the directory
                </Link>
              </div>
            )}
            <div className="mt-14 flex flex-wrap gap-3 text-sm">
              <span className="text-muted">Filter by town:</span>
              {locations.map((l) => (
                <Link key={l.id} href={`/discover?category=${slug}&town=${l.slug}`} className="rounded-sm border border-line px-3 py-1 hover:bg-sand">
                  {l.name}
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-10 rounded-sm border border-dashed border-line bg-paper px-6 py-16 text-center">
            <h2 className="font-display text-2xl">Listings coming soon</h2>
            <p className="mt-2 text-sm text-muted">We&apos;re adding places to this category. Check back shortly.</p>
            <Link href="/discover" className="mt-6 inline-block rounded-sm bg-forest px-5 py-2.5 text-sm font-semibold text-white">
              Browse all places
            </Link>
          </div>
        )}
      </Container>
    </main>
  );
}
