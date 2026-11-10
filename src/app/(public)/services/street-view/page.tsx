import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Google Street View services",
  description: "Indoor Google Street View for shops, gyms, salons and restaurants in Zambia, so customers can look inside before they visit.",
  alternates: { canonical: "/services/street-view" },
};

const types = ["Shops", "Gyms", "Salons", "Restaurants"];

export default function StreetViewPage() {
  return (
    <main>
      <Container className="max-w-4xl py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Google Street View services</p>
        <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">Let customers step inside before they visit.</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          An indoor Google Street View is a professionally captured walk-through that appears on your Google Maps listing. People
          searching for your business can look around inside, see the atmosphere and know what to expect.
        </p>

        <h2 className="font-display mt-12 text-2xl">Best suited to</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {types.map((t) => (
            <li key={t} className="rounded-sm border border-line bg-paper px-4 py-2 text-sm">{t}</li>
          ))}
        </ul>

        <h2 className="font-display mt-12 text-2xl">How it works</h2>
        <ol className="mt-5 space-y-4 text-ink/85">
          <li><strong>1. Request a quote.</strong> Tell us about your business and its size.</li>
          <li><strong>2. We visit and capture.</strong> We photograph the inside of your premises at a time that suits you.</li>
          <li><strong>3. We publish.</strong> The imagery is published to your Google Maps listing.</li>
        </ol>

        <p className="mt-10 rounded-sm bg-sand/50 p-5 text-sm text-ink/80">
          Please note: Street View gives customers a clearer preview of your business. We cannot promise higher Google rankings or
          a specific number of customers.
        </p>

        <Link href="/services/quote?service=street_view" className="mt-10 inline-block rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark">
          Request a Street View quote
        </Link>
      </Container>
    </main>
  );
}
