import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Packages",
  description: "Choose between a premium 360° virtual tour and a Google Street View package for your business.",
  alternates: { canonical: "/services/packages" },
};

// Pricing is deliberately not shown: add real prices here once you have decided them.
const packages = [
  {
    name: "Premium 360° tour",
    for: "Hotels, real estate, venues, conference centres, campuses, galleries",
    service: "virtual_tour",
    items: ["Connected 360° scenes", "Interactive navigation", "Information hotspots", "Your branding", "Website embed code and share link", "Directory listing where applicable"],
  },
  {
    name: "Google Street View",
    for: "Shops, gyms, salons, restaurants",
    service: "street_view",
    items: ["Professional indoor capture", "Published to your Google Maps listing", "Quick turnaround for small premises"],
  },
];

export default function PackagesPage() {
  return (
    <main>
      <Container className="py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Packages</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">Choose what fits your space</h1>
        <p className="mt-4 max-w-2xl text-muted">Every space is different, so we quote based on size and number of scenes.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {packages.map((p) => (
            <div key={p.name} className="flex flex-col rounded-sm border border-line bg-paper p-8">
              <h2 className="font-display text-2xl">{p.name}</h2>
              <p className="mt-2 text-sm text-muted">{p.for}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.items.map((i) => (
                  <li key={i} className="flex gap-2.5"><Check size={16} className="mt-0.5 shrink-0 text-forest" />{i}</li>
                ))}
              </ul>
              <Link href={`/services/quote?service=${p.service}`} className="mt-8 rounded-sm bg-forest px-5 py-3 text-center text-sm font-semibold text-white hover:bg-forest-dark">
                Get a quote
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}
