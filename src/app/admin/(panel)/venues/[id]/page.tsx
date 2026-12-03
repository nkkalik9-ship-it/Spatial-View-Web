import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BasicsForm, type EditableVenue } from "@/components/admin/BasicsForm";
import { MediaManager } from "@/components/admin/MediaManager";
import { PublishPanel, type Check } from "@/components/admin/PublishPanel";
import { ShareLinks, type ShareRow } from "@/components/admin/ShareLinks";
import { TourForm } from "@/components/admin/TourForm";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import type { Amenity, Category, Location, VenueMedia } from "@/lib/types";

export const metadata: Metadata = { title: "Edit listing" };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function shareState(revokedAt: string | null, expiresAt: string | null): ShareRow["state"] {
  if (revokedAt) return "revoked";
  if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) return "expired";
  return "active";
}

function Step({ n, id, title, children }: { n: number; id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 rounded-sm border border-line bg-paper p-6 sm:p-8">
      <h2 className="font-display text-2xl"><span className="mr-2 text-bronze">{n}.</span>{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default async function EditVenuePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { created } = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: venue } = await supabase.from("venues").select("*").eq("id", id).maybeSingle();
  if (!venue) notFound();

  const [{ data: categories }, { data: locations }, { data: amenities }, { data: links }, { data: media }, { data: shareRows }] = await Promise.all([
    supabase.from("categories").select("*").order("display_order"),
    supabase.from("locations").select("*").order("display_order"),
    supabase.from("amenities").select("id, name, slug").order("name"),
    supabase.from("venue_amenities").select("amenity_id").eq("venue_id", id),
    supabase.from("venue_media").select("id, media_url, media_type, caption, alt_text, display_order, is_featured").eq("venue_id", id).order("display_order"),
    supabase.from("private_shares").select("*").eq("venue_id", id).order("created_at", { ascending: false }),
  ]);

  const mediaList = (media ?? []) as VenueMedia[];
  const images = mediaList.filter((m) => m.media_type === "image");

  const checks: Check[] = [
    { label: "Name and category", ok: !!venue.name && !!venue.category_id, need: "both" },
    { label: "Town", ok: !!venue.location_id, need: "public" },
    { label: "Featured photo", ok: !!venue.featured_image, need: "public" },
    { label: "At least one photo or a virtual tour", ok: !!venue.featured_image || venue.tour_available, need: "private" },
    { label: "Description", ok: !!venue.description || !!venue.short_description, need: "optional" },
    { label: "Contact details", ok: !!(venue.phone || venue.whatsapp || venue.email), need: "optional" },
    { label: "Virtual tour", ok: venue.tour_available, need: "optional" },
  ];

  // Dates are formatted here (Zambia time) so the browser shows exactly what the server computed.
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-ZM", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lusaka" });
  const fmtTime = (d: string) => new Date(d).toLocaleString("en-ZM", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lusaka" });
  const shares: ShareRow[] = (shareRows ?? []).map((s) => ({
    id: s.id,
    token: s.token,
    label: s.label,
    hideContact: s.hide_contact,
    state: shareState(s.revoked_at, s.expires_at),
    expiresText: s.expires_at ? fmt(s.expires_at) : null,
    createdText: fmt(s.created_at),
    viewCount: s.view_count,
    lastViewedText: s.last_viewed_at ? fmtTime(s.last_viewed_at) : null,
  }));

  const editable: EditableVenue = {
    id: venue.id,
    name: venue.name,
    slug: venue.slug,
    category_id: venue.category_id,
    location_id: venue.location_id,
    short_description: venue.short_description,
    description: venue.description,
    address: venue.address,
    latitude: venue.latitude,
    longitude: venue.longitude,
    phone: venue.phone,
    email: venue.email,
    whatsapp: venue.whatsapp,
    website: venue.website,
    price_from: venue.price_from,
    price_to: venue.price_to,
    capacity_min: venue.capacity_min,
    capacity_max: venue.capacity_max,
    details: (venue.details ?? {}) as Record<string, unknown>,
    featured: venue.featured,
    verified: venue.verified,
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">{venue.name}</h1>
      {created && <p role="status" className="mt-3 rounded-sm bg-sand/60 p-3 text-sm text-forest">Listing created as a draft. Now add photos below.</p>}

      <nav aria-label="Steps" className="mt-6 flex flex-wrap gap-2 text-sm">
        {[["#details", "1 Details"], ["#media", "2 Photos"], ["#tour-settings", "3 Tour"], ["#publish", "4 Visibility"], ["#share", "5 Private sharing"]].map(([href, label]) => (
          <a key={href} href={href} className="rounded-sm border border-line bg-paper px-3 py-1.5 hover:bg-sand">{label}</a>
        ))}
      </nav>

      <div className="mt-8 space-y-8">
        <Step n={1} id="details" title="Details">
          <BasicsForm
            venue={editable}
            categories={(categories ?? []) as Category[]}
            locations={(locations ?? []) as Location[]}
            amenities={(amenities ?? []) as Amenity[]}
            amenityIds={(links ?? []).map((l) => l.amenity_id)}
          />
        </Step>
        <Step n={2} id="media" title="Photos">
          <MediaManager venueId={venue.id} venueName={venue.name} media={mediaList} />
        </Step>
        <Step n={3} id="tour-settings" title="Virtual tour">
          <TourForm venueId={venue.id} tourType={venue.tour_type} tourUrl={venue.tour_url} previewImage={venue.tour_preview_image} images={images} />
        </Step>
        <Step n={4} id="publish" title="Preview and visibility">
          <PublishPanel venueId={venue.id} slug={venue.slug} status={venue.publication_status} checks={checks} />
        </Step>
        <Step n={5} id="share" title="Private sharing">
          <ShareLinks venueId={venue.id} venueName={venue.name} status={venue.publication_status} baseUrl={site.url.replace(/\/$/, "")} shares={shares} />
        </Step>
      </div>
    </div>
  );
}
