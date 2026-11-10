import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "About",
  description: `About ${site.name}, a visual discovery directory for places across Zambia.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main>
      <Container className="max-w-3xl py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">About</p>
        <h1 className="font-display mt-3 text-4xl sm:text-5xl">See a place before you go.</h1>
        <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/85">
          <p>
            {site.name} is a visual discovery directory for Zambia. We help people explore hotels, lodges, venues, properties,
            campuses and galleries through real photographs and immersive 360° virtual tours.
          </p>
          <p>
            Every listing is added and checked by us, so what you see is what you get. We are a directory, not a booking
            marketplace: you contact the place directly.
          </p>
          <p>
            We also create virtual tours and Google Street View experiences for businesses that want to be discovered this way.
          </p>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/discover" className="rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark">Discover places</Link>
          <Link href="/services" className="rounded-sm border border-forest px-6 py-3 text-sm font-semibold text-forest hover:bg-forest hover:text-white">Virtual tour services</Link>
        </div>
      </Container>
    </main>
  );
}
