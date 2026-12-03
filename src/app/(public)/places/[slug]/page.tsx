import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Globe, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { site } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { ListingCard } from "@/components/directory/ListingCard";
import { CategoryDetails } from "@/components/listing/CategoryDetails";
import { EnquiryForm } from "@/components/listing/EnquiryForm";
import { Gallery } from "@/components/listing/Gallery";
import { TourLoader } from "@/components/tour/TourLoader";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";
import { formatCapacity, formatPrice, mapsLink, telLink, whatsappLink } from "@/lib/format";
import { getRelatedVenues, getVenueBySlug } from "@/lib/queries/venues";
import { getEmbedUrl, tourLabels } from "@/lib/tour";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await getVenueBySlug(slug);
  if (!v) return {};
  const title = `${v.name}${v.location ? ` in ${v.location.name}` : ""}`;
  const description = v.short_description ?? v.description?.slice(0, 160) ?? site.description;
  const image = v.featured_image ?? v.venue_media[0]?.media_url;
  return {
    title,
    description,
    alternates: { canonical: `/places/${v.slug}` },
    openGraph: { title, description, type: "website", url: `/places/${v.slug}`, images: image ? [{ url: image }] : undefined },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PlacePage({ params }: Props) {
  const { slug } = await params;
  const venue = await getVenueBySlug(slug);
  if (!venue) notFound();

  const related = await getRelatedVenues(venue);
  const price = formatPrice(venue.price_from, venue.price_to);
  const capacity = formatCapacity(venue.capacity_min, venue.capacity_max);
  const wa = whatsappLink(venue.whatsapp ?? site.contact.whatsapp, `Hello, I found ${venue.name} on ${site.name} and would like more information.`);
  const tel = telLink(venue.phone);
  const amenities = venue.venue_amenities.map((a) => a.amenity).filter((a): a is NonNullable<typeof a> => !!a);

  // Gallery: use uploaded media; fall back to the featured image when no media rows exist.
  const images = venue.venue_media.filter((m) => m.media_type === "image");
  const gallery =
    images.length > 0
      ? images
      : venue.featured_image
        ? [{ id: "featured", media_url: venue.featured_image, media_type: "image" as const, caption: null, alt_text: venue.name, display_order: 0, is_featured: true }]
        : [];

  const hasTour = venue.tour_available && venue.tour_url;
  const embedUrl = hasTour ? getEmbedUrl(venue.tour_type, venue.tour_url) : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": venue.category?.detail_schema === "hotel" ? "LodgingBusiness" : "LocalBusiness",
    name: venue.name,
    description: venue.short_description ?? undefined,
    image: gallery[0]?.media_url,
    url: `${site.url}/places/${venue.slug}`,
    telephone: venue.phone ?? undefined,
    address: { "@type": "PostalAddress", streetAddress: venue.address ?? undefined, addressLocality: venue.location?.name, addressCountry: "ZM" },
    geo: venue.latitude != null && venue.longitude != null ? { "@type": "GeoCoordinates", latitude: venue.latitude, longitude: venue.longitude } : undefined,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        // Escape "<" so venue text can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Container className="py-10">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/discover" className="hover:text-forest">Discover</Link>
          {venue.category && (
            <>
              {" / "}
              <Link href={`/categories/${venue.category.slug}`} className="hover:text-forest">{venue.category.name}</Link>
            </>
          )}
        </nav>

        <header className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl">{venue.name}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{venue.location?.name ?? "Zambia"}</span>
              <span>{venue.category?.name}</span>
              {hasTour && <span className="font-semibold text-forest">● {tourLabels[venue.tour_type]} available</span>}
              {venue.is_demo && <span className="rounded-sm bg-ink px-2 py-0.5 text-[11px] font-semibold uppercase text-white">Demo listing</span>}
            </p>
          </div>
          {hasTour && (
            <a href="#tour" className="inline-flex items-center gap-2 rounded-xl bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#18A34A]">
              Explore virtual tour
            </a>
          )}
        </header>

        {gallery.length > 0 ? (
          <div className="mt-8">
            <Gallery images={gallery} venueName={venue.name} />
          </div>
        ) : (
          <div className="mt-8 aspect-[21/9] overflow-hidden rounded-sm">
            <PlaceholderArt schema={venue.category?.detail_schema} seed={venue.slug} caption="Photos coming soon" iconSize={56} />
          </div>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="space-y-12">
            {hasTour && venue.tour_url && (
              <TourLoader
                venueName={venue.name}
                previewImage={venue.tour_preview_image ?? venue.featured_image}
                embedUrl={embedUrl}
                externalUrl={venue.tour_url}
                label={tourLabels[venue.tour_type]}
              />
            )}

            {venue.description && (
              <section>
                <h2 className="font-display text-2xl">About</h2>
                <div className="mt-4 space-y-4 leading-relaxed text-ink/85">
                  {venue.description.split(/\n{2,}/).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            )}

            {amenities.length > 0 && (
              <section>
                <h2 className="font-display text-2xl">Facilities &amp; amenities</h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {amenities.map((a) => (
                    <li key={a.id} className="flex items-center gap-2.5 text-sm">
                      <Check size={16} className="text-forest" /> {a.name}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <CategoryDetails schema={venue.category?.detail_schema ?? null} details={venue.details} />

            {(price || capacity) && (
              <section>
                <h2 className="font-display text-2xl">Pricing &amp; capacity</h2>
                <dl className="mt-5 grid gap-6 sm:grid-cols-2">
                  {price && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Price</dt>
                      <dd className="mt-1 font-display text-2xl text-forest">{price}</dd>
                      <dd className="mt-1 text-xs text-muted">Prices are a guide and may change. Please confirm with the venue.</dd>
                    </div>
                  )}
                  {capacity && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Capacity</dt>
                      <dd className="mt-1 font-display text-2xl text-forest">{capacity}</dd>
                    </div>
                  )}
                </dl>
              </section>
            )}

            <section>
              <h2 className="font-display text-2xl">Location</h2>
              {venue.address && <p className="mt-4 text-ink/85">{venue.address}{venue.location ? `, ${venue.location.name}` : ""}</p>}
              <a
                href={mapsLink(venue)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-sm border border-forest px-5 py-2.5 text-sm font-semibold text-forest hover:bg-forest hover:text-white"
              >
                <Navigation size={16} /> Get directions
              </a>
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-sm border border-line bg-paper p-6">
              <h2 className="font-display text-2xl">Contact</h2>
              <ul className="mt-5 space-y-3 text-sm">
                {venue.phone && tel && (
                  <li><a href={tel} className="inline-flex items-center gap-2.5 hover:text-forest"><Phone size={16} />{venue.phone}</a></li>
                )}
                {venue.email && (
                  <li><a href={`mailto:${venue.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-forest"><Mail size={16} />{venue.email}</a></li>
                )}
                {venue.website && /^https?:\/\//.test(venue.website) && (
                  <li><a href={venue.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 break-all hover:text-forest"><Globe size={16} />Website</a></li>
                )}
              </ul>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 rounded-sm bg-[#1f8f4e] px-4 py-3 text-sm font-semibold text-white hover:bg-[#187540]"
                >
                  <MessageCircle size={17} /> Enquire on WhatsApp
                </a>
              )}
              <div className="mt-6 border-t border-line pt-6">
                <h3 className="text-sm font-semibold">Or send a message</h3>
                <div className="relative mt-4">
                  <EnquiryForm venueId={venue.id} venueName={venue.name} />
                </div>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-display text-3xl">Related places</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((v) => (
                <ListingCard key={v.id} venue={v} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </main>
  );
}
