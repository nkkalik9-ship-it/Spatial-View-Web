import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PrivateListing } from "@/components/listing/PrivateListing";
import { getSharedVenue } from "@/lib/queries/shared";

type Props = { params: Promise<{ token: string }> };

// Link-preview fetchers (WhatsApp, Facebook and so on) should not count as someone viewing the listing.
const BOT = /bot|crawler|spider|facebookexternalhit|whatsapp|telegram|slack|discord|skype|linkedin|twitter|embedly|preview|curl|wget/i;

const NO_INDEX = { index: false, follow: false, nocache: true, noarchive: true } as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const data = await getSharedVenue(token, false);
  if (!data) return { title: "Link unavailable", robots: NO_INDEX };
  const { venue } = data;
  const description = venue.short_description ?? "A private preview.";
  return {
    title: venue.name,
    description,
    robots: NO_INDEX,
    referrer: "no-referrer",
    openGraph: { title: venue.name, description, type: "website", images: venue.featured_image ? [{ url: venue.featured_image }] : undefined },
    twitter: { card: "summary_large_image", title: venue.name, description },
  };
}

export default async function PrivateViewPage({ params }: Props) {
  const { token } = await params;
  const ua = (await headers()).get("user-agent") ?? "";
  const data = await getSharedVenue(token, !BOT.test(ua));
  if (!data) notFound();
  return <PrivateListing data={data} />;
}
