"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { VenueMedia } from "@/lib/types";

export function Gallery({ images, venueName }: { images: VenueMedia[]; venueName: string }) {
  const [open, setOpen] = useState<number | null>(null);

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
  const [first, ...rest] = images;
  const grid = rest.slice(0, 4);

  return (
    <>
      <div className="grid gap-2 sm:grid-cols-4 sm:grid-rows-2">
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="relative col-span-4 aspect-[16/10] overflow-hidden rounded-sm sm:col-span-2 sm:row-span-2 sm:aspect-auto"
        >
          <Image
            src={first.media_url}
            alt={first.alt_text || venueName}
            fill
            priority
            sizes="(min-width:640px) 50vw, 100vw"
            className="object-cover"
          />
        </button>
        {grid.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setOpen(i + 1)}
            className="relative hidden aspect-[4/3] overflow-hidden rounded-sm sm:block"
          >
            <Image
              src={img.media_url}
              alt={img.alt_text || `${venueName} photo ${i + 2}`}
              fill
              sizes="25vw"
              className="object-cover"
            />
            {i === grid.length - 1 && images.length > 5 && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-medium text-white">
                +{images.length - 5} more
              </span>
            )}
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <button type="button" onClick={() => setOpen(0)} className="mt-3 text-sm text-forest hover:underline sm:hidden">
          View all {images.length} photos
        </button>
      )}

      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo gallery" className="fixed inset-0 z-50 flex items-center justify-center bg-black/90">
          <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute right-4 top-4 p-2 text-white">
            <X size={26} />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setOpen((open - 1 + images.length) % images.length)}
                className="absolute left-3 p-2 text-white"
              >
                <ChevronLeft size={32} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setOpen((open + 1) % images.length)}
                className="absolute right-3 p-2 text-white"
              >
                <ChevronRight size={32} />
              </button>
            </>
          )}
          <figure className="relative h-[80vh] w-[92vw] max-w-5xl">
            <Image
              src={images[open].media_url}
              alt={images[open].alt_text || venueName}
              fill
              sizes="92vw"
              className="object-contain"
            />
            {images[open].caption && (
              <figcaption className="absolute inset-x-0 -bottom-8 text-center text-sm text-white/80">
                {images[open].caption}
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </>
  );
}
