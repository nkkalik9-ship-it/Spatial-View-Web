import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { Gallery } from "@/components/listing/Gallery";
import { TourLoader } from "@/components/tour/TourLoader";
import { requireAdmin } from "@/lib/auth";
import { formatCapacity, formatPrice } from "@/lib/format";
import { getEmbedUrl, tourLabels } from "@/lib/tour";
import type { TourType } from "@/config/site";
import type { VenueMedia } from "@/lib/types";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Admin-only preview. Works for drafts because it reads with the signed-in admin session. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: v } = await supabase
    .from("venues")
    .select("*, category:categories(name), location:locations(name), venue_media(id, media_url, media_type, caption, alt_text, display_order, is_featured)")
    .eq("id", id)
    .maybeSingle();
  if (!v) notFound();

  const category = v.category as unknown as { name: string } | null;
  const location = v.location as unknown as { name: string } | null;
  const media = ((v.venue_media ?? []) as VenueMedia[]).filter((m) => m.media_type === "image").sort((a, b) => a.display_order - b.display_order);
  const type = v.tour_type as TourType;
  const hasTour = v.tour_available && v.tour_url;
  const embed = hasTour ? getEmbedUrl(type, v.tour_url) : null;
  const price = formatPrice(v.price_from, v.price_to);
  const capacity = formatCapacity(v.capacity_min, v.capacity_max);

  return (
    <div className="max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm bg-sand/60 p-3 text-sm">
        <span>
          <strong>Preview.</strong> Status: <span className="capitalize">{v.publication_status}</span>.{" "}
          {v.publication_status !== "published" && "This listing is not visible to the public yet."}
        </span>
        <Link href={`/admin/venues/${v.id}`} className="font-semibold text-forest hover:underline">← Back to editor</Link>
      </div>

      <h1 className="font-display text-4xl">{v.name}</h1>
      <p className="mt-2 flex items-center gap-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5"><MapPin size={14} />{location?.name ?? "No town set"}</span>
        <span>{category?.name}</span>
        {hasTour && <span className="font-semibold text-forest">● {tourLabels[type]} available</span>}
      </p>

      {media.length > 0 && <div className="mt-6"><Gallery images={media} venueName={v.name} /></div>}

      {hasTour && v.tour_url && (
        <div className="mt-8">
          <TourLoader venueName={v.name} previewImage={v.tour_preview_image ?? v.featured_image} embedUrl={embed} externalUrl={v.tour_url} label={tourLabels[type]} />
          {!embed && <p className="mt-3 text-xs text-muted">This link cannot be shown inside the page, so visitors will see an &ldquo;Open virtual tour&rdquo; button that opens it in a new tab.</p>}
        </div>
      )}

      {(v.short_description || v.description) && (
        <section className="mt-8">
          <h2 className="font-display text-2xl">About</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/85">{v.description ?? v.short_description}</p>
        </section>
      )}
      {(price || capacity) && (
        <p className="mt-6 text-sm text-ink/85">{[price, capacity].filter(Boolean).join(" · ")}</p>
      )}
      <p className="mt-8 text-xs text-muted">This is a simplified preview. Facilities, contact details and related places appear on the live page once published.</p>
    </div>
  );
}
