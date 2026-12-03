"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Grid, Maximize2, X } from "lucide-react";
import type { VenueMedia } from "@/lib/types";

export function Gallery({ images, venueName }: { images: VenueMedia[]; venueName: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [mobileIndex, setMobileIndex] = useState(0);
  const mobileScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % images.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images.length]);

  if (!images.length) return null;

  const main = images[0];
  const side = images.slice(1, 5);
  const extraCount = images.length - 5;

  // Track horizontal scroll position on mobile swipe to update page counter indicator
  const handleMobileScroll = () => {
    const el = mobileScrollRef.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setMobileIndex(index);
  };

  return (
    <>
      {/* ================= MOBILE SWIPABLE CAROUSEL (< 640px) ================= */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#28282B] shadow-sm sm:hidden">
        <div
          ref={mobileScrollRef}
          onScroll={handleMobileScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth scrollbar-none [-webkit-overflow-scrolling:touch]"
        >
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setOpen(idx)}
              aria-label={`Open photo ${idx + 1} of ${images.length}`}
              className="relative aspect-[4/3] w-full shrink-0 snap-center overflow-hidden focus:outline-none active:brightness-90 transition-[filter] duration-100"
            >
              <Image
                src={img.media_url}
                alt={img.alt_text || `${venueName} photo ${idx + 1}`}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>

        {/* Counter Badge & Indicator on Mobile */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#28282B]/90 px-3 py-1.5 text-xs font-bold text-white">
          {mobileIndex + 1} / {images.length}
        </div>

        <button
          type="button"
          onClick={() => setOpen(mobileIndex)}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1.5 text-xs font-bold text-white transition-transform duration-100 active:scale-[0.95]"
        >
          <Grid size={13} /> View all
        </button>
      </div>

      {/* ================= DESKTOP BOUNDED SHOWCASE (≥ 640px) ================= */}
      <div className="relative hidden overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#28282B] shadow-sm sm:block">
        {images.length === 1 ? (
          <button
            type="button"
            onClick={() => setOpen(0)}
            aria-label="View photo in full screen"
            className="group relative block aspect-[16/9] w-full overflow-hidden"
          >
            <Image
              src={main.media_url}
              alt={main.alt_text || venueName}
              fill
              priority
              sizes="(min-width:1280px) 1200px, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-102"
            />
            <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-[10px] bg-[#28282B]/90 px-3 py-1.5 text-xs font-bold text-white">
              <Maximize2 size={13} /> Fullscreen
            </span>
          </button>
        ) : (
          <div className="grid gap-2 sm:h-[420px] sm:grid-cols-4 sm:grid-rows-2">
            {/* Primary Hero Tile (Left 2 columns, spans 2 rows) */}
            <button
              type="button"
              onClick={() => setOpen(0)}
              aria-label={`View primary photo of ${venueName}`}
              className="group relative col-span-2 row-span-2 aspect-[4/3] w-full overflow-hidden sm:aspect-auto"
            >
              <Image
                src={main.media_url}
                alt={main.alt_text || venueName}
                fill
                priority
                sizes="(min-width:640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-103"
              />
              <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
            </button>

            {/* Thumbnail Grid (Right 2 columns) */}
            {side.map((img, idx) => {
              const globalIndex = idx + 1;
              const isLastTile = idx === side.length - 1;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setOpen(globalIndex)}
                  aria-label={`View photo ${globalIndex + 1}`}
                  className="group relative hidden overflow-hidden sm:block"
                >
                  <Image
                    src={img.media_url}
                    alt={img.alt_text || `${venueName} photo ${globalIndex + 1}`}
                    fill
                    sizes="25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />

                  {/* Overlaid More Photos Counter */}
                  {isLastTile && extraCount > 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#28282B]/75 text-white">
                      <Grid size={18} className="mb-1" />
                      <span className="text-xs font-bold">+{extraCount} more</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Floating "Show All Photos" Pill Badge */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={() => setOpen(0)}
            className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/75 px-3.5 py-2 text-xs font-bold text-white shadow-lg transition-transform duration-100 hover:bg-black active:scale-[0.95]"
          >
            <Grid size={14} />
            <span>Show all {images.length} photos</span>
          </button>
        )}
      </div>

      {/* Lightbox Modal (Modern Clean Dark Canvas) */}
      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overscroll-contain bg-[#18181B] p-4 animate-fade-scale"
        >
          {/* Top Bar with Counter & Close */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-4 text-white">
            <span className="rounded-full bg-[#28282B] px-3 py-1 text-xs font-bold text-white/90">
              {open + 1} / {images.length}
            </span>
            <button
              type="button"
              aria-label="Close photo viewer"
              onClick={() => setOpen(null)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#28282B] text-white transition-all duration-100 hover:bg-white/20 active:scale-[0.95]"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setOpen((open - 1 + images.length) % images.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#28282B] text-white transition-all duration-100 hover:bg-white/20 active:scale-[0.95]"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setOpen((open + 1) % images.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-[#28282B] text-white transition-all duration-100 hover:bg-white/20 active:scale-[0.95]"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Active Image */}
          <figure className="relative h-[78vh] w-[90vw] max-w-5xl">
            <Image
              src={images[open].media_url}
              alt={images[open].alt_text || venueName}
              fill
              sizes="90vw"
              className="rounded-lg object-contain"
            />
            {images[open].caption && (
              <figcaption className="absolute inset-x-0 -bottom-8 text-center text-xs text-white/80">
                {images[open].caption}
              </figcaption>
            )}
          </figure>

          {/* Bottom Thumbnails Strip */}
          {images.length > 1 && (
            <div className="safe-bottom absolute bottom-4 flex max-w-xl gap-2 overflow-x-auto rounded-xl bg-[#28282B] p-2 scrollbar-none [-webkit-overflow-scrolling:touch]">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setOpen(i)}
                  className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-md border-2 transition-all ${
                    open === i ? "border-[#1DB954] opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img.media_url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
