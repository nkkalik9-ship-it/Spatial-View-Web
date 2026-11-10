import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { QuoteForm } from "@/components/services/QuoteForm";
import { getCategories, getLocations } from "@/lib/queries/venues";

export const metadata: Metadata = {
  title: "Request a quote",
  description: "Tell us about your space and we'll recommend a 360° virtual tour or Google Street View package.",
  alternates: { canonical: "/services/quote" },
};

export const revalidate = 3600;

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const { service } = await searchParams;
  const [categories, locations] = await Promise.all([getCategories(), getLocations()]);
  const defaultService = ["virtual_tour", "street_view", "both"].includes(service ?? "") ? service : "not_sure";
  return (
    <main>
      <Container className="max-w-3xl py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Virtual tour services</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Request a quote</h1>
        <p className="mt-4 text-muted">Tell us about your space. We&apos;ll reply with a recommendation and a quote.</p>
        <div className="relative mt-10">
          <QuoteForm
            categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
            locations={locations.map((l) => ({ value: l.slug, label: l.name }))}
            defaultService={defaultService}
          />
        </div>
      </Container>
    </main>
  );
}
