import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Compass, MapPin, MousePointerClick, Orbit } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { SearchBar } from "@/components/directory/SearchBar";
import {
  getCategories,
  getCategoryCounts,
  getFeaturedVenues,
  getLocationCounts,
  getLocations,
  searchVenues,
} from "@/lib/queries/venues";

export const revalidate = 300; // rebuild at most every 5 minutes

export default async function HomePage() {
  const [categories, locations, featured, locationCounts, categoryCounts, tourVenues] = await Promise.all([
    getCategories(),
    getLocations(),
    getFeaturedVenues(6),
    getLocationCounts(),
    getCategoryCounts(),
    searchVenues({ tour: true, limit: 1 }),
  ]);

  // Hero uses a real venue photo when one exists, otherwise a plain forest background.
  const heroImage = featured.find((v) => v.featured_image)?.featured_image ?? null;
  const tourPreview = tourVenues.venues[0] ?? null;

  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest-dark text-white">
        {heroImage && (
          <Image src={heroImage} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        )}
        <Container className="py-24 sm:py-32 lg:py-40">
          <p className="fade-up text-xs font-semibold uppercase tracking-[0.22em] text-bronze">Zambia · Virtual discovery</p>
          <h1 className="font-display fade-up mt-5 max-w-3xl text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Discover places before you visit.
          </h1>
          <p className="fade-up mt-6 max-w-xl text-lg leading-relaxed text-white/85">
            Explore hotels, venues, properties and campuses through photographs and immersive 360° tours, from wherever you are.
          </p>
          <div className="fade-up mt-10 max-w-4xl">
            <SearchBar categories={categories} locations={locations} />
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section id="categories" className="scroll-mt-20 py-20">
        <Container>
          <SectionHeading eyebrow="Explore" title="Browse by category" />
          <div className="mt-10 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <Link key={c.id} href={`/categories/${c.slug}`} className="group bg-paper p-6 transition-colors hover:bg-sand/50">
                <h3 className="font-display text-xl text-ink">{c.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted">{c.description}</p>
                <p className="mt-5 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-forest">
                  {categoryCounts[c.slug] ? `${categoryCounts[c.slug]} listed` : "Coming soon"}
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="pb-20">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Featured" title="Places worth exploring" />
              <Link href="/discover" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline">
                View all places <ArrowRight size={15} />
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((v) => (
                <ListingCard key={v.id} venue={v} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Explore virtually */}
      <section className="bg-sand/40 py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Explore virtually"
              title="Walk through before you arrive"
              intro="A 360° tour lets you move through a space, room by room, and see its size, layout and atmosphere for yourself. It helps you decide with confidence, whether you are choosing a wedding venue, a hotel or a campus."
            />
            <ul className="mt-8 space-y-4 text-sm text-ink/85">
              <li className="flex gap-3">
                <MousePointerClick className="mt-0.5 shrink-0 text-bronze" size={18} /> Tap a listing with the “Virtual tour” badge.
              </li>
              <li className="flex gap-3">
                <Orbit className="mt-0.5 shrink-0 text-bronze" size={18} /> Press “Explore virtual tour”. It only loads when you ask, so it won&apos;t use your data until then.
              </li>
              <li className="flex gap-3">
                <Compass className="mt-0.5 shrink-0 text-bronze" size={18} /> Drag to look around and tap the hotspots to move between scenes.
              </li>
            </ul>
            <Link
              href="/discover?tour=1"
              className="mt-8 inline-block rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark"
            >
              Browse places with virtual tours
            </Link>
          </div>
          {tourPreview ? (
            <Link href={`/places/${tourPreview.slug}#tour`} className="group relative block aspect-[16/10] overflow-hidden rounded-sm bg-forest-dark">
              {(tourPreview.tour_preview_image ?? tourPreview.featured_image) && (
                <Image
                  src={(tourPreview.tour_preview_image ?? tourPreview.featured_image)!}
                  alt={`Virtual tour preview of ${tourPreview.name}`}
                  fill
                  sizes="(min-width:1024px) 50vw, 100vw"
                  className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              )}
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
                <Orbit size={40} />
                <span className="rounded-sm bg-white px-5 py-2.5 text-sm font-semibold text-forest">Try {tourPreview.name}</span>
              </span>
            </Link>
          ) : (
            <div className="flex aspect-[16/10] flex-col items-center justify-center gap-3 rounded-sm bg-forest-dark text-white">
              <Orbit size={40} />
              <p className="text-sm text-white/80">Virtual tours appear here as listings are added.</p>
            </div>
          )}
        </Container>
      </section>

      {/* Locations */}
      <section id="locations" className="scroll-mt-20 py-20">
        <Container>
          <SectionHeading eyebrow="Locations" title="Discover by town" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {locations.map((l) => {
              const n = locationCounts[l.slug] ?? 0;
              const inner = (
                <>
                  <MapPin className="text-bronze" size={20} />
                  <h3 className="font-display mt-4 text-2xl">{l.name}</h3>
                  <p className="mt-1 text-sm text-muted">{n ? `${n} ${n === 1 ? "place" : "places"}` : "Coming soon"}</p>
                </>
              );
              return n ? (
                <Link key={l.id} href={`/locations/${l.slug}`} className="rounded-sm border border-line bg-paper p-6 transition-shadow hover:shadow-md">
                  {inner}
                </Link>
              ) : (
                <div key={l.id} className="rounded-sm border border-dashed border-line p-6 opacity-70">
                  {inner}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Services promo */}
      <section className="pb-4">
        <Container>
          <div className="grid items-center gap-8 rounded-sm bg-forest px-8 py-14 text-white sm:px-14 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-bronze">For businesses</p>
              <h2 className="font-display mt-3 text-3xl sm:text-4xl">Want your space to be explored like this?</h2>
              <p className="mt-4 max-w-xl text-white/80">
                We capture premium 360° virtual tours for hotels, venues, properties, campuses and galleries, and Google Street View
                for shops, gyms, salons and restaurants.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href="/services/quote" className="inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-semibold text-forest hover:bg-sand">
                <Camera size={16} /> Request a quote
              </Link>
              <Link href="/services" className="rounded-sm border border-white/40 px-6 py-3 text-sm font-semibold hover:bg-white/10">
                Our services
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
