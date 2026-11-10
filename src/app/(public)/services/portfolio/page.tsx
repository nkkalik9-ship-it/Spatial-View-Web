import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { searchVenues } from "@/lib/queries/venues";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Virtual tours we have created for venues, hotels, properties and campuses in Zambia.",
  alternates: { canonical: "/services/portfolio" },
};

export const revalidate = 300;

export default async function PortfolioPage() {
  // The portfolio is simply the published listings that have a virtual tour.
  const { venues } = await searchVenues({ tour: true, limit: 24 });
  return (
    <main>
      <Container className="py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Portfolio</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Tours we have created</h1>
        {venues.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((v) => (
              <ListingCard key={v.id} venue={v} />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-muted">Our first virtual tours will appear here soon.</p>
        )}
        <Link href="/services/quote" className="mt-12 inline-block rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark">
          Request a quote
        </Link>
      </Container>
    </main>
  );
}
