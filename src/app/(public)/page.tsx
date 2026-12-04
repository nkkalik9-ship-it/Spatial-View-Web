import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Camera, Compass, Glasses, MapPin, Orbit, Play, Sparkles } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { SearchBar } from "@/components/directory/SearchBar";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { HeroArt } from "@/components/ui/HeroArt";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";
import {
  getCategories,
  getCategoryCounts,
  getCovers,
  getFeaturedVenues,
  getLocationCounts,
  getLocations,
  searchVenues,
} from "@/lib/queries/venues";

export const revalidate = 300;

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

  const heroImage = covers.hero ?? featured.find((v) => v.featured_image)?.featured_image ?? null;
  const tourPreview = tourVenues.venues[0] ?? null;

  return (
    <main className="bg-[#F8F9FA]">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden bg-[#28282B] text-white">
        {heroImage ? (
          <>
            <Image src={heroImage} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#28282B] via-[#28282B]/60 to-transparent" />
          </>
        ) : (
          <HeroArt />
        )}
        <Container className="py-20 sm:py-28 lg:py-36">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#1DB954]">
            <Glasses size={14} /> Virtual Discovery &amp; 360° Tours in Zambia
          </div>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Explore venues &amp; places before you visit.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
            Immersive 360° spatial walkthroughs, hotels, campuses, and real estate properties across Zambia.
          </p>

          <div className="mt-8 max-w-4xl">
            <SearchBar categories={categories} locations={locations} />
          </div>

          {/* Quick Categories Pills Row */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#9CA3AF]">Quick browse:</span>
            <Link
              href="/discover"
              className="rounded-full bg-[#1DB954] px-3 py-1 text-xs font-bold text-white shadow-sm hover:bg-[#18A34A]"
            >
              All Tours
            </Link>
            <Link
              href="/discover?tour=1"
              className="badge-vr-gradient rounded-full px-3 py-1 text-xs font-bold shadow-sm"
            >
              ★ 360° VR Ready
            </Link>
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured 360° Tours Feed */}
      {featured.length > 0 && (
        <section className="py-16">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1DB954]">Featured Directory</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#28282B] sm:text-3xl">
                  Popular Virtual Tours
                </h2>
              </div>
              <Link
                href="/discover"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1DB954] hover:underline"
              >
                View all places <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((v) => (
                <ListingCard key={v.id} venue={v} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Categories Grid */}
      <section id="categories" className="scroll-mt-20 border-y border-[#E5E7EB] bg-white py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1DB954]">Categories</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#28282B] sm:text-3xl">
                Browse by Category
              </h2>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((c) => {
              const cover = covers.categories[c.slug];
              const n = categoryCounts[c.slug];
              return (
                <Link
                  key={c.id}
                  href={`/categories/${c.slug}`}
                  className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] transition-all hover:shadow-md"
                >
                  {cover ? (
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <PlaceholderArt
                      schema={c.detail_schema}
                      seed={c.slug}
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#28282B]/80">
                      <CategoryIcon schema={c.detail_schema} size={16} />
                    </span>
                    <h3 className="text-base font-bold leading-tight">{c.name}</h3>
                    <p className="mt-1 flex items-center justify-between text-[11px] font-semibold text-white/80">
                      <span>{n ? `${n} listed` : "Explore"}</span>
                      <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Walkthrough 360 Explainer */}
      <section className="py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="badge-vr-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
              <Sparkles size={12} /> Interactive Spatial View
            </div>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#28282B] sm:text-4xl">
              Walk through any space before you book or visit
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6B7280]">
              Our virtual tours let you navigate room by room with full 360° panoramas, layout perspectives, and mobile-first performance that consumes minimal bandwidth.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { title: "Mobile & Fast", desc: "Loads on-demand to save your mobile data." },
                { title: "VR Ready", desc: "Compatible with smartphones and VR headsets." },
                { title: "Floor-by-Floor", desc: "Hop between rooms, halls, and gardens." },
                { title: "Verified Places", desc: "Accurate representations of Zambian spaces." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-sm">
                  <p className="text-xs font-bold text-[#28282B]">{item.title}</p>
                  <p className="mt-1 text-[11px] text-[#6B7280]">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex gap-3">
              <Link
                href="/discover?tour=1"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
              >
                <Play size={13} className="fill-white" /> Launch Featured Tour
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E5E7EB] bg-white px-5 py-2.5 text-xs font-bold text-[#28282B] transition-all duration-100 hover:bg-[#F3F4F6] active:scale-[0.97]"
              >
                Capture Your Venue
              </Link>
            </div>
          </div>

          {tourPreview && (tourPreview.tour_preview_image ?? tourPreview.featured_image) ? (
            <Link
              href={`/places/${tourPreview.slug}#tour`}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#28282B] shadow-xl"
            >
              <Image
                src={(tourPreview.tour_preview_image ?? tourPreview.featured_image)!}
                alt={`Virtual tour preview of ${tourPreview.name}`}
                fill
                sizes="(min-width:1024px) 50vw, 100vw"
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/30 p-6 text-center text-white">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1DB954] text-white shadow-lg transition-transform group-hover:scale-110">
                  <Play size={24} className="ml-1 fill-white" />
                </span>
                <span className="rounded-full bg-[#28282B]/90 px-4 py-1.5 text-xs font-bold">
                  Tour: {tourPreview.name}
                </span>
              </div>
            </Link>
          ) : (
            <div className="aspect-[16/10] rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm">
              <PlaceholderArt schema={null} seed="walkthrough" />
            </div>
          )}
        </Container>
      </section>

      {/* Locations */}
      <section id="locations" className="scroll-mt-20 border-t border-[#E5E7EB] bg-white py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#1DB954]">Locations</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#28282B] sm:text-3xl">
                Explore by Town
              </h2>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {locations.map((l) => {
              const n = locationCounts[l.slug] ?? 0;
              const cover = covers.locations[l.slug];
              const body = (
                <>
                  {cover ? (
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="(min-width:1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <PlaceholderArt schema={null} seed={`town-${l.slug}`} iconSize={36} />
                  )}
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <MapPin size={15} className="mb-1 text-[#1DB954]" />
                    <h3 className="text-base font-bold leading-tight">{l.name}</h3>
                    <p className="mt-0.5 text-xs text-white/80">{n ? `${n} places` : "Coming soon"}</p>
                  </div>
                </>
              );
              const cls = "group relative block aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] transition-all hover:shadow-md";
              return n ? (
                <Link key={l.id} href={`/locations/${l.slug}`} className={cls}>
                  {body}
                </Link>
              ) : (
                <div key={l.id} className={`${cls} opacity-70`}>
                  {body}
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Services CTA Banner */}
      <section className="py-12">
        <Container>
          <div className="relative overflow-hidden rounded-2xl bg-[#28282B] p-8 text-white shadow-xl sm:p-12">
            <div className="max-w-2xl">
              <span className="badge-vr-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider">
                <Camera size={12} /> B2B Services
              </span>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Want your venue captured in high-definition 360°?
              </h2>
              <p className="mt-2 text-sm text-[#9CA3AF]">
                We photograph and build interactive virtual tours, Google Street View integrations, and custom virtual walkthroughs for businesses across Zambia.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/services/quote"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
                >
                  Request a Free Quote
                </Link>
                <Link
                  href="/services"
                  className="inline-flex min-h-[44px] items-center rounded-[10px] border border-white/20 bg-white/5 px-5 py-2.5 text-xs font-bold text-white transition-all duration-100 hover:bg-white/10 active:scale-[0.97]"
                >
                  View Packages
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
