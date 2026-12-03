"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Maximize2, Orbit, Sparkles } from "lucide-react";

type Props = {
  venueName: string;
  previewImage: string | null;
  embedUrl: string | null;
  externalUrl: string;
  label: string;
};

/**
 * Click-to-load virtual tour player.
 * - Preview image shown until the user taps "Explore virtual tour".
 * - Once active, the Kuula/Street View iframe fills the player with ALL touch/pointer events
 *   passing through. The container deliberately does NOT use overflow-hidden when the
 *   iframe is live, because overflow-hidden causes iOS Safari to swallow touch events
 *   inside iframes, breaking Kuula hotspot navigation on mobile.
 */
export function TourLoader({ venueName, previewImage, embedUrl, externalUrl, label }: Props) {
  const [active, setActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Activate when the page #tour anchor is targeted (e.g. from the header CTA)
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === "#tour") setActive(true);
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  function goFullscreen() {
    const el = containerRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
  }

  // Resolve the URL to embed. Kuula share/post links are embeddable directly.
  const resolvedEmbedUrl =
    embedUrl ||
    (externalUrl.includes("kuula.co") ? externalUrl : null);

  return (
    <section aria-label="Virtual tour" className="scroll-mt-24" id="tour">
      {active && resolvedEmbedUrl ? (
        /**
         * ACTIVE STATE — iframe container.
         * Key: NO overflow-hidden here. The border-radius is applied only via the iframe's
         * own className so touch events are never clipped by the parent on iOS Safari.
         */
        <div ref={containerRef} className="relative aspect-[16/10] rounded-2xl border border-[#E5E7EB] shadow-md">
          <iframe
            src={resolvedEmbedUrl}
            title={`${label} of ${venueName}`}
            /* Fill the rounded container exactly */
            className="absolute inset-0 h-full w-full rounded-2xl border-0"
            /* Kuula requires pointer-lock for drag navigation; vr/gyroscope for mobile */
            allow="fullscreen; autoplay; vr; xr-spatial-tracking; gyroscope; accelerometer; pointer-lock"
            allowFullScreen
            /* Use eager so it starts loading immediately on click */
            loading="eager"
            referrerPolicy="no-referrer-when-downgrade"
            /* Allow all sandbox features Kuula needs */
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-pointer-lock allow-top-navigation allow-presentation"
          />
        </div>
      ) : (
        /**
         * PREVIEW STATE — lightweight image + tap-to-load button.
         * overflow-hidden is fine here because there's no iframe inside.
         */
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#28282B] shadow-md">
          {previewImage && (
            <Image
              src={previewImage}
              alt={`Preview of the ${label.toLowerCase()} of ${venueName}`}
              fill
              sizes="(min-width:1024px) 66vw, 100vw"
              className="object-cover opacity-75"
            />
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-black/70 via-black/40 to-black/10 p-6 text-center">
            <span className="badge-vr-gradient inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-sm">
              <Sparkles size={12} /> Interactive 360° Space
            </span>
            <Orbit className="text-[#1DB954]" size={42} />
            {resolvedEmbedUrl ? (
              <button
                type="button"
                onClick={() => setActive(true)}
                className="flex items-center gap-2 rounded-xl bg-[#1DB954] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition-transform hover:bg-[#18A34A] active:scale-95"
              >
                Explore virtual tour
              </button>
            ) : (
              /* Cannot be embedded (e.g. Street View share link) — open externally */
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-[#1DB954] px-7 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-[#18A34A] active:scale-95"
              >
                Open virtual tour
              </a>
            )}
            <p className="text-xs text-white/80">Tour loads right here when you tap — no new tab.</p>
          </div>
        </div>
      )}

      {/* Controls row: shown once tour is live */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        {active && resolvedEmbedUrl && (
          <span className="flex items-center gap-1.5 font-semibold text-[#1DB954]">
            ● 360° Tour Active
          </span>
        )}
        <div className="ml-auto flex gap-4">
          {active && resolvedEmbedUrl && (
            <button
              type="button"
              onClick={goFullscreen}
              className="inline-flex items-center gap-1.5 font-bold text-[#28282B] hover:text-[#1DB954]"
            >
              <Maximize2 size={14} /> Fullscreen
            </button>
          )}
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#6B7280] hover:text-[#1DB954]"
          >
            <ExternalLink size={13} /> Open in Kuula
          </a>
        </div>
      </div>
    </section>
  );
}

