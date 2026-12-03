import { Check, Globe, Lock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";
import { CategoryDetails } from "@/components/listing/CategoryDetails";
import { Gallery } from "@/components/listing/Gallery";
import { TourLoader } from "@/components/tour/TourLoader";
import { formatCapacity, formatPrice, mapsLink, telLink, whatsappLink } from "@/lib/format";
import { getEmbedUrl, tourLabels } from "@/lib/tour";
import type { SharedVenue } from "@/lib/types";

/** The page a visitor sees through a private share link. No directory navigation, no related places. */
export function PrivateListing({ data }: { data: SharedVenue }) {
  const { venue, category, location, share, amenities } = data;
  const price = formatPrice(venue.price_from, venue.price_to);
  const capacity = formatCapacity(venue.capacity_min, venue.capacity_max);

  const images = data.media.filter((m) => m.media_type === "image");
  const gallery =
    images.length > 0
      ? images
      : venue.featured_image
        ? [{ id: "featured", media_url: venue.featured_image, media_type: "image" as const, caption: null, alt_text: venue.name, display_order: 0, is_featured: true }]
        : [];

  const hasTour = venue.tour_available && !!venue.tour_url;
  const embedUrl = hasTour ? getEmbedUrl(venue.tour_type, venue.tour_url) : null;

  const wa = whatsappLink(venue.whatsapp, `Hello, I viewed the private preview of ${venue.name} and would like more information.`);
  const tel = telLink(venue.phone);
  const hasContact = !share.hide_contact && !!(wa || tel || venue.email || venue.website);

  return (
    <main>
      <Container className="py-10">
        <p className="inline-flex items-center gap-1.5 rounded-sm bg-sand/70 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest">
          <Lock size={12} /> Private preview
        </p>
        <h1 className="font-display mt-4 text-4xl sm:text-5xl">{venue.name}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          {location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} />
              {location.name}
            </span>
          )}
          {category && <span>{category.name}</span>}
          {hasTour && <span className="font-semibold text-forest">● {tourLabels[venue.tour_type]} available</span>}
        </p>

        {gallery.length > 0 ? (
          <div className="mt-8">
            <Gallery images={gallery} venueName={venue.name} />
          </div>
        ) : (
          !hasTour && (
            <div className="mt-8 aspect-[21/9] overflow-hidden rounded-sm">
              <PlaceholderArt schema={category?.detail_schema} seed={venue.slug} caption="Photos coming soon" iconSize={56} />
            </div>
          )
        )}

        <div className={`mt-12 grid gap-12 ${hasContact ? "lg:grid-cols-[1fr_340px]" : ""}`}>
          <div className="min-w-0 space-y-12">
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
                    <li key={a} className="flex items-center gap-2.5 text-sm">
                      <Check size={16} className="text-forest" /> {a}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <CategoryDetails schema={category?.detail_schema ?? null} details={venue.details} />

            {(price || capacity) && (
              <section>
                <h2 className="font-display text-2xl">Pricing &amp; capacity</h2>
                <dl className="mt-5 grid gap-6 sm:grid-cols-2">
                  {price && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Price</dt>
                      <dd className="font-display mt-1 text-2xl text-forest">{price}</dd>
                    </div>
                  )}
                  {capacity && (
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Capacity</dt>
                      <dd className="font-display mt-1 text-2xl text-forest">{capacity}</dd>
                    </div>
                  )}
                </dl>
              </section>
            )}

            {(venue.address || (venue.latitude != null && venue.longitude != null)) && (
              <section>
                <h2 className="font-display text-2xl">Location</h2>
                {venue.address && (
                  <p className="mt-4 text-ink/85">
                    {venue.address}
                    {location ? `, ${location.name}` : ""}
                  </p>
                )}
                <a
                  href={mapsLink({ latitude: venue.latitude, longitude: venue.longitude, address: venue.address, name: venue.name })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-sm border border-forest px-5 py-2.5 text-sm font-semibold text-forest hover:bg-forest hover:text-white"
                >
                  <Navigation size={16} /> Get directions
                </a>
              </section>
            )}
          </div>

          {hasContact && (
            <aside className="lg:sticky lg:top-8 lg:self-start">
              <div className="rounded-sm border border-line bg-paper p-6">
                <h2 className="font-display text-2xl">Contact</h2>
                <ul className="mt-5 space-y-3 text-sm">
                  {venue.phone && tel && (
                    <li>
                      <a href={tel} className="inline-flex items-center gap-2.5 hover:text-forest">
                        <Phone size={16} />
                        {venue.phone}
                      </a>
                    </li>
                  )}
                  {venue.email && (
                    <li>
                      <a href={`mailto:${venue.email}`} className="inline-flex items-center gap-2.5 break-all hover:text-forest">
                        <Mail size={16} />
                        {venue.email}
                      </a>
                    </li>
                  )}
                  {venue.website && /^https?:\/\//.test(venue.website) && (
                    <li>
                      <a href={venue.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 break-all hover:text-forest">
                        <Globe size={16} />
                        Website
                      </a>
                    </li>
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
              </div>
            </aside>
          )}
        </div>
      </Container>
    </main>
  );
}
