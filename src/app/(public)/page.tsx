import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Compass, MapPin, MousePointerClick, Orbit, Smartphone } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { SearchBar } from "@/components/directory/SearchBar";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { HeroArt } from "@/components/ui/HeroArt";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";
import { TourArt } from "@/components/ui/TourArt";
import {
  getCategories,
  getCategoryCounts,
  getCovers,
  getFeaturedVenues,
  getLocationCounts,
  getLocations,
  searchVenues,
} from "@/lib/queries/venues";

export const revalidate = 300; // rebuild at most every 5 minutes

export default async function HomePage() {
  const [categories, locations, featured, locationCounts, categoryCounts, tourVenues, covers] = await Promise.all([
    getCategories(),
    getLocations(),
    getFeaturedVenues(6),
    getLocationCounts(),
    getCategoryCounts(),
    searchVenues({ tour: true, limit: 1 }),
    getCovers(),
  ]);

  // Hero uses a real venue photo when one exists, otherwise the brand artwork.
  const heroImage = featured.find((v) => v.featured_image)?.featured_image ?? null;
  const tourPreview = tourVenues.venues[0] ?? null;

  return (
    <main>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest-dark text-white">
        {heroImage ? (
          <>
            <Image src={heroImage} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-dark/85 via-forest-dark/55 to-forest-dark/20" />
          </>
        ) : (
          <HeroArt />
        )}
        <Container className="py-24 sm:py-32 lg:py-44">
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

      {/* Categories: image-led tiles */}
      <section id="categories" className="scroll-mt-20 py-20">
        <Container>
          <SectionHeading eyebrow="Explore" title="Browse by category" />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((c) => {
              const cover = covers.categories[c.slug];
              const n = categoryCounts[c.slug];
              return (
                <Link key={c.id} href={`/categories/${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-sm bg-sand sm:aspect-[4/3] lg:aspect-[4/5]">
                  {cover ? (
                    <Image src={cover} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <PlaceholderArt schema={c.detail_schema} seed={c.slug} className="transition-transform duration-500 group-hover:scale-105" />
                  )}
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                      <CategoryIcon schema={c.detail_schema} size={18} />
                    </span>
                    <h3 className="font-display text-lg leading-tight sm:text-xl">{c.name}</h3>
                    <p className="mt-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-white/80">
                      {n ? `${n} listed` : "Coming soon"}
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </p>
                  </div>
                </Link>
              );
            })}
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
            <ol className="mt-8 space-y-5">
              {[
                { icon: MousePointerClick, title: "Pick a place", text: "Look for the “Virtual tour” badge on any listing." },
                { icon: Orbit, title: "Tap to start", text: "The tour only loads when you ask, so it won't use your data until then." },
                { icon: Compass, title: "Look around", text: "Drag to look in any direction and tap the arrows to move between rooms." },
                { icon: Smartphone, title: "Works on your phone", text: "Designed for mobile screens and slower connections." },
              ].map((s) => (
                <li key={s.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                    <s.icon size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-ink">{s.title}</span>
                    <span className="block text-sm text-muted">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <Link
              href="/discover?tour=1"
              className="mt-8 inline-block rounded-sm bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark"
            >
              Browse places with virtual tours
            </Link>
          </div>
          {tourPreview && (tourPreview.tour_preview_image ?? tourPreview.featured_image) ? (
            <Link href={`/places/${tourPreview.slug}#tour`} className="group relative block aspect-[16/10] overflow-hidden rounded-sm bg-forest-dark">
              <Image
                src={(tourPreview.tour_preview_image ?? tourPreview.featured_image)!}
                alt={`Virtual tour preview of ${tourPreview.name}`}
                fill
                sizes="(min-width:1024px) 50vw, 100vw"
                className="object-cover opacity-85 transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
                <Orbit size={40} />
                <span className="rounded-sm bg-white px-5 py-2.5 text-sm font-semibold text-forest">Try {tourPreview.name}</span>
              </span>
            </Link>
          ) : (
            <TourArt />
          )}
        </Container>
      </section>

      {/* Locations: image-led tiles */}
      <section id="locations" className="scroll-mt-20 py-20">
        <Container>
          <SectionHeading eyebrow="Locations" title="Discover by town" />
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {locations.map((l) => {
              const n = locationCounts[l.slug] ?? 0;
              const cover = covers.locations[l.slug];
              const body = (
                <>
                  {cover ? (
                    <Image src={cover} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <PlaceholderArt schema={null} seed={`town-${l.slug}`} iconSize={40} />
                  )}
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <MapPin size={16} className="mb-2 opacity-90" />
                    <h3 className="font-display text-2xl leading-tight">{l.name}</h3>
                    <p className="mt-1 text-xs text-white/80">{n ? `${n} ${n === 1 ? "place" : "places"}` : "Coming soon"}</p>
                  </div>
                </>
              );
              const cls = "group relative block aspect-[4/3] overflow-hidden rounded-sm bg-sand";
              return n ? (
                <Link key={l.id} href={`/locations/${l.slug}`} className={cls}>
                  {body}
                </Link>
              ) : (
                <div key={l.id} className={`${cls} opacity-80`}>
                  {body}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Services promo */}
      <section className="pb-4">
        <Container>
          <div className="relative isolate overflow-hidden rounded-sm bg-forest px-8 py-14 text-white sm:px-14">
            <svg aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio="xMaxYMid slice" className="absolute inset-y-0 right-0 -z-10 h-full w-2/3 opacity-20">
              <g fill="none" stroke="#e8dfcc">
                {[40, 80, 125, 175, 230, 290].map((r) => (
                  <circle key={r} cx="300" cy="150" r={r} />
                ))}
                <ellipse cx="300" cy="150" rx="290" ry="80" />
              </g>
            </svg>
            <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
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
          </div>
        </Container>
      </section>
    </main>
  );
}
