"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Bookmark, Check, MapPin, Play, Share2, Sparkles } from "lucide-react";
import type { Venue } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { useBookmarks } from "@/lib/bookmarks";
import { PlaceholderArt } from "@/components/ui/PlaceholderArt";

export function ListingCard({ venue, priority = false }: { venue: Venue; priority?: boolean }) {
  const price = formatPrice(venue.price_from, venue.price_to);
  const isVrReady = venue.tour_available;
  const { isSaved, toggle } = useBookmarks();
  const [copied, setCopied] = useState(false);
  const saved = isSaved(venue.id);

  async function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    const url = typeof window !== "undefined" ? `${window.location.origin}/places/${venue.slug}` : `/places/${venue.slug}`;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: venue.name, url });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted contexts
      }
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99]">
      {/* Media Header (16:10 aspect ratio) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F4F6]">
        {venue.featured_image ? (
          <Image
            src={venue.featured_image}
            alt={venue.name}
            fill
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <PlaceholderArt
            schema={venue.category?.detail_schema}
            seed={venue.slug}
            caption="Preview coming soon"
            className="transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {/* Top-Left Badge (VR / 360° gradient or featured) */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {isVrReady ? (
            <span className="badge-vr-gradient inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
              <Sparkles size={11} /> 360° TOUR • VR READY
            </span>
          ) : (
            <span className="rounded-full bg-[#28282B]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Visual Tour
            </span>
          )}

          {venue.featured && (
            <span className="rounded-full bg-[#28282B]/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Featured
            </span>
          )}
        </div>

        {/* Top-Right Price or Rating pill */}
        {price && (
          <div className="absolute right-3 top-3 rounded-full bg-[#28282B]/90 px-2.5 py-1 text-[11px] font-bold text-white">
            {price}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Title */}
        <Link href={`/places/${venue.slug}`} className="hover:text-[#1DB954]">
          <h3 className="line-clamp-1 text-base font-bold text-[#28282B] group-hover:text-[#1DB954]">
            {venue.name}
          </h3>
        </Link>

        {/* Location & Category Subtitle */}
        <p className="mt-1 flex items-center gap-1 text-[13px] text-[#6B7280]">
          <MapPin size={13} className="shrink-0 text-[#9CA3AF]" />
          <span className="truncate">{venue.location?.name ?? "Zambia"}</span>
          <span>•</span>
          <span className="truncate font-medium text-[#4B5563]">{venue.category?.name}</span>
        </p>

        {/* Feature specs: Panoramas / Description snippet */}
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6B7280]">
          {venue.short_description || "High-resolution 360° spatial walkthrough with full interactive controls."}
        </p>

        {/* Footer Action Row */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link
            href={`/places/${venue.slug}${isVrReady ? "#tour" : ""}`}
            className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-[#1DB954] px-3 text-xs font-bold text-white transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
          >
            <Play size={13} className="fill-white" />
            {isVrReady ? "Launch 360° Tour" : "Explore Place"}
          </Link>

          <button
            type="button"
            aria-label={saved ? "Remove bookmark" : "Bookmark this place"}
            aria-pressed={saved}
            onClick={(e) => {
              e.preventDefault();
              toggle(venue.id);
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-all duration-100 active:scale-[0.97] ${
              saved
                ? "border-[#1DB954]/40 bg-[#1DB954]/10 text-[#1DB954]"
                : "border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#28282B]"
            }`}
          >
            <Bookmark size={15} className={saved ? "fill-[#1DB954]" : undefined} />
          </button>

          <button
            type="button"
            aria-label={copied ? "Link copied" : "Share place"}
            title={copied ? "Link copied" : "Share place"}
            onClick={handleShare}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border transition-all duration-100 active:scale-[0.97] ${
              copied
                ? "border-[#1DB954]/40 bg-[#1DB954]/10 text-[#1DB954]"
                : "border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#28282B]"
            }`}
          >
            {copied ? <Check size={15} /> : <Share2 size={15} />}
          </button>
        </div>
      </div>
    </article>
  );
}
