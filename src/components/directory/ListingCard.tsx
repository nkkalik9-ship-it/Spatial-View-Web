import Image from "next/image";
import Link from "next/link";
import { MapPin, Orbit } from "lucide-react";
import type { Venue } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";

export function ListingCard({ venue, priority = false }: { venue: Venue; priority?: boolean }) {
  const price = formatPrice(venue.price_from, venue.price_to);
  return (
    <Link
      href={`/places/${venue.slug}`}
      className="group block overflow-hidden rounded-sm border border-line bg-paper transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        {venue.featured_image ? (
          <Image
            src={venue.featured_image}
            alt={venue.name}
            fill
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <PlaceholderArt schema={venue.category?.detail_schema} seed={venue.slug} caption="Photos coming soon" className="transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {venue.featured && (
            <span className="rounded-sm bg-bronze px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
              Featured
            </span>
          )}
          {venue.is_demo && (
            <span className="rounded-sm bg-ink/80 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
              Demo
            </span>
          )}
        </div>
        {venue.tour_available && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-forest px-2.5 py-1 text-xs font-medium text-white">
            <Orbit size={13} /> Virtual tour
          </span>
        )}
      </div>
      <div className="p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-bronze">{venue.category?.name}</p>
        <h3 className="font-display mt-1.5 text-xl leading-snug text-ink">{venue.name}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} /> {venue.location?.name ?? "Zambia"}
        </p>
        {venue.short_description && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink/80">{venue.short_description}</p>
        )}
        {price && <p className="mt-3 text-sm font-medium text-forest">{price}</p>}
      </div>
    </Link>
  );
}
