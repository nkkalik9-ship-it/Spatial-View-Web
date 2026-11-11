"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ExternalLink, Maximize2, Orbit, X } from "lucide-react";

type Props = {
  venueName: string;
  previewImage: string | null;
  embedUrl: string | null; // null = cannot be embedded, offer external link only
  externalUrl: string;
  label: string;
};

/**
 * Heavy tour iframes load ONLY after the visitor clicks. Until then we show a light preview image.
 */
export function TourLoader({ venueName, previewImage, embedUrl, externalUrl, label }: Props) {
  const [active, setActive] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);

  function goFullscreen() {
    const el = frameRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
  }

  return (
    <section aria-label="Virtual tour" className="scroll-mt-24" id="tour">
      <div ref={frameRef} className="relative aspect-[16/10] overflow-hidden rounded-sm bg-forest-dark">
        {active && embedUrl ? (
          <>
            <iframe
              src={embedUrl}
              title={`${label} of ${venueName}`}
              className="absolute inset-0 h-full w-full border-0"
              allow="fullscreen; accelerometer; gyroscope; xr-spatial-tracking"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            {/* <button
              type="button"
              onClick={() => setActive(false)}
              aria-label="Close tour"
              className="absolute right-3 top-3 rounded-sm bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <X size={18} />
            </button> */}
          </>
        ) : (
          <>
            {previewImage && (
              <Image
                src={previewImage}
                alt={`Preview of the ${label.toLowerCase()} of ${venueName}`}
                fill
                sizes="(min-width:1024px) 66vw, 100vw"
                className="object-cover opacity-80"
              />
            )}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-black/50 to-transparent p-6 text-center">
              <Orbit className="text-white" size={36} />
              {embedUrl ? (
                <button
                  type="button"
                  onClick={() => setActive(true)}
                  className="rounded-sm bg-white px-6 py-3 text-sm font-semibold text-forest shadow hover:bg-sand"
                >
                  Explore virtual tour
                </button>
              ) : (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-sm bg-white px-6 py-3 text-sm font-semibold text-forest shadow hover:bg-sand"
                >
                  Open virtual tour
                </a>
              )}
              <p className="text-xs text-white/80">The tour loads only when you tap, to save your data.</p>
            </div>
          </>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        {active && embedUrl && (
          <button type="button" onClick={goFullscreen} className="inline-flex items-center gap-1.5 text-forest hover:underline">
            <Maximize2 size={15} /> Fullscreen
          </button>
        )}
        <a
          href={externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-forest hover:underline"
        >
          <ExternalLink size={15} /> Open in a new tab
        </a>
      </div>
    </section>
  );
}
