"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, MapPin, Navigation, Orbit, Play, RotateCcw, Sparkles } from "lucide-react";
import type { Venue } from "@/lib/types";
import { formatPrice, mapsLink } from "@/lib/format";

// Zambia bounding box: [minLon, minLat, maxLon, maxLat]
const ZAMBIA_BBOX = "21.9,-18.1,33.7,-8.2";

function buildOsmEmbedUrl(venue: Venue | null, showWholeCountry: boolean): string {
  if (!showWholeCountry && venue?.latitude != null && venue?.longitude != null) {
    const lat = Number(venue.latitude);
    const lon = Number(venue.longitude);
    const delta = 0.02;
    const bbox = `${(lon - delta).toFixed(5)},${(lat - delta).toFixed(5)},${(lon + delta).toFixed(5)},${(lat + delta).toFixed(5)}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(5)},${lon.toFixed(5)}`;
  }
  return `https://www.openstreetmap.org/export/embed.html?bbox=${ZAMBIA_BBOX}&layer=mapnik`;
}

export function DiscoverMap({ venues }: { venues: Venue[] }) {
  const firstWithCoords = useMemo(
    () => venues.find((v) => v.latitude != null && v.longitude != null) ?? venues[0] ?? null,
    [venues],
  );

  const [selectedId, setSelectedId] = useState<string | null>(firstWithCoords?.id ?? null);
  const [wholeCountry, setWholeCountry] = useState(!firstWithCoords || firstWithCoords.latitude == null);

  const selected = useMemo(
    () => venues.find((v) => v.id === selectedId) ?? firstWithCoords,
    [venues, selectedId, firstWithCoords],
  );

  const mappedCount = venues.filter((v) => v.latitude != null && v.longitude != null).length;
  const embedSrc = buildOsmEmbedUrl(selected, wholeCountry);

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Interactive Map Canvas (first on mobile, right on desktop) */}
      <div className="order-1 space-y-4 lg:order-2 lg:sticky lg:top-20 lg:self-start">
        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#28282B]">
              <MapPin size={14} className="text-[#1DB954]" />
              <span>
                {!wholeCountry && selected?.latitude != null
                  ? selected.name
                  : `Zambia (${mappedCount} pinned ${mappedCount === 1 ? "place" : "places"})`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWholeCountry(true)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-[10px] border border-[#E5E7EB] px-2.5 text-[11px] font-semibold text-[#6B7280] transition-all duration-100 hover:bg-[#F3F4F6] hover:text-[#28282B] active:scale-[0.97]"
            >
              <RotateCcw size={12} /> Reset view
            </button>
          </div>

          <div className="relative aspect-[4/3] w-full bg-[#F3F4F6] sm:aspect-[16/10]">
            <iframe
              key={embedSrc}
              src={embedSrc}
              title={selected ? `Map showing ${selected.name}` : "Map of places in Zambia"}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
            />
          </div>

          {/* Selected Venue Quick Card */}
          {selected && (
            <div className="flex flex-col gap-3 border-t border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-bold text-[#28282B]">{selected.name}</h3>
                  {selected.tour_available && (
                    <span className="badge-vr-gradient inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                      <Sparkles size={10} /> 360°
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-[#6B7280]">
                  {selected.address ? `${selected.address}, ` : ""}
                  {selected.location?.name ?? "Zambia"}
                  {selected.latitude == null && " · Exact pin not set"}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <a
                  href={mapsLink(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[#E5E7EB] bg-white px-3.5 text-xs font-bold text-[#28282B] transition-all duration-100 hover:bg-[#F3F4F6] active:scale-[0.97]"
                >
                  <Navigation size={13} /> Directions
                  <ExternalLink size={11} className="text-[#9CA3AF]" />
                </a>
                <Link
                  href={`/places/${selected.slug}${selected.tour_available ? "#tour" : ""}`}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#1DB954] px-4 text-xs font-bold text-white transition-all duration-100 hover:bg-[#18A34A] active:scale-[0.97]"
                >
                  {selected.tour_available ? <Play size={13} className="fill-white" /> : <Orbit size={13} />}
                  {selected.tour_available ? "Launch Tour" : "View Place"}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Venue Selector List (second on mobile, left on desktop) */}
      <div className="order-2 space-y-2.5 lg:order-1">
        {venues.map((v) => {
          const isSelected = selected?.id === v.id;
          const hasCoords = v.latitude != null && v.longitude != null;
          const price = formatPrice(v.price_from, v.price_to);

          return (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                setSelectedId(v.id);
                setWholeCountry(!hasCoords);
              }}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all duration-100 active:scale-[0.98] ${
                isSelected
                  ? "border-[#1DB954] bg-[#1DB954]/5 shadow-xs"
                  : "border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#F9FAFB]"
              }`}
            >
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[10px] bg-[#F3F4F6]">
                {v.featured_image ? (
                  <Image src={v.featured_image} alt={v.name} fill sizes="80px" className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#9CA3AF]">
                    <MapPin size={18} />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-[#28282B]">{v.name}</p>
                  {v.tour_available && (
                    <span className="shrink-0 rounded-full bg-[#1DB954]/15 px-2 py-0.5 text-[10px] font-bold text-[#1DB954]">
                      360°
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-[#6B7280]">
                  {v.location?.name ?? "Zambia"} · {v.category?.name}
                </p>
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span className={hasCoords ? "font-semibold text-[#1DB954]" : "text-[#9CA3AF]"}>
                    {hasCoords ? "Pinned on map" : "Town location"}
                  </span>
                  {price && <span className="font-bold text-[#28282B]">{price}</span>}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
