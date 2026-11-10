import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Layers, MousePointerClick, Palette, Code2, LayoutList } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Virtual tour services",
  description:
    "Professional 360° virtual tours for hotels, real estate, venues, conference centres, campuses and galleries across Zambia.",
  alternates: { canonical: "/services" },
};

const features = [
  { icon: Layers, title: "Connected panoramic scenes", text: "High-resolution 360° photographs linked together so visitors move through your space naturally." },
  { icon: MousePointerClick, title: "Interactive navigation", text: "Visitors tap arrows to walk from room to room or jump to any area from a scene menu." },
  { icon: LayoutList, title: "Information hotspots", text: "Add details such as room rates, facilities, floor plans or opening hours right inside the tour." },
  { icon: Palette, title: "Your branding", text: "Your logo and colours on the tour, so it looks like part of your business." },
  { icon: Code2, title: "Website embedding", text: "Embed the tour on your own website and share a direct link on WhatsApp and social media." },
  { icon: Building2, title: "Directory listing", text: "Where it fits, your space also gets a dedicated listing in our discovery directory." },
];

export default function ServicesPage() {
  return (
    <main>
      <Container className="py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">Virtual tour services</p>
        <h1 className="font-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">
          Let people explore your space before they arrive.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          We create premium 360° virtual tours for hotels and lodges, real estate, wedding and event venues, conference centres,
          universities, colleges and art galleries.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/services/quote?service=virtual_tour" className="rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark">
            Request a quote
          </Link>
          <Link href="/services/portfolio" className="rounded-sm border border-forest px-6 py-3 text-sm font-semibold text-forest hover:bg-forest hover:text-white">
            See our portfolio
          </Link>
        </div>
      </Container>

      <section className="bg-sand/40 py-16">
        <Container>
          <SectionHeading eyebrow="What you get" title="More than a set of photos" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-sm border border-line bg-paper p-6">
                <f.icon className="text-bronze" size={22} />
                <h3 className="font-display mt-4 text-xl">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-16">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/services/street-view" className="rounded-sm border border-line bg-paper p-8 hover:shadow-md">
            <h3 className="font-display text-2xl">Own a shop, gym, salon or restaurant?</h3>
            <p className="mt-3 text-sm text-muted">Our Google Street View service is a simple way to let customers look inside before they visit.</p>
            <p className="mt-5 text-sm font-semibold text-forest">Learn about Street View →</p>
          </Link>
          <Link href="/services/packages" className="rounded-sm border border-line bg-paper p-8 hover:shadow-md">
            <h3 className="font-display text-2xl">Packages</h3>
            <p className="mt-3 text-sm text-muted">See what is included and which option suits your type of space.</p>
            <p className="mt-5 text-sm font-semibold text-forest">View packages →</p>
          </Link>
        </div>
      </Container>
    </main>
  );
}
