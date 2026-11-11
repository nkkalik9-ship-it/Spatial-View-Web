import { ChevronRight, Info, Orbit } from "lucide-react";

/**
 * Illustration of what a 360° tour looks like: a panoramic room, a navigation arrow and
 * information hotspots. Shown on the homepage until a real tour exists to preview.
 */
export function TourArt() {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-forest-dark text-white" role="img" aria-label="Illustration of a 360 degree virtual tour with navigation arrows and information hotspots">
      <svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="tour-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c4a38" />
            <stop offset="1" stopColor="#1d3626" />
          </linearGradient>
          <linearGradient id="tour-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3d3226" />
            <stop offset="1" stopColor="#241d15" />
          </linearGradient>
        </defs>
        <rect width="800" height="500" fill="url(#tour-wall)" />
        {/* floor with perspective lines */}
        <path d="M0 300 H800 V500 H0 Z" fill="url(#tour-floor)" />
        <g stroke="#e8dfcc" strokeOpacity="0.12">
          {[-400, -240, -100, 40, 180, 320, 460, 600, 740, 880, 1020, 1200].map((x) => (
            <line key={x} x1="400" y1="300" x2={x} y2="500" />
          ))}
          <line x1="0" y1="340" x2="800" y2="340" />
          <line x1="0" y1="400" x2="800" y2="400" />
        </g>
        {/* windows and doorway */}
        <rect x="90" y="110" width="130" height="150" rx="2" fill="#b08d57" fillOpacity="0.25" stroke="#e8dfcc" strokeOpacity="0.3" />
        <rect x="580" y="110" width="130" height="150" rx="2" fill="#b08d57" fillOpacity="0.25" stroke="#e8dfcc" strokeOpacity="0.3" />
        <rect x="340" y="140" width="120" height="160" rx="2" fill="#0f1f16" stroke="#e8dfcc" strokeOpacity="0.3" />
        <rect x="0" y="296" width="800" height="8" fill="#e8dfcc" fillOpacity="0.12" />
      </svg>

      {/* hotspots */}
      <span className="absolute left-[18%] top-[36%] flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-forest shadow ring-4 ring-white/25">
        <Info size={16} />
      </span>
      <span className="absolute left-[76%] top-[34%] flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-forest shadow ring-4 ring-white/25">
        <Info size={16} />
      </span>
      <span className="absolute left-1/2 top-[68%] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full bg-bronze text-white shadow ring-4 ring-bronze/30">
        <ChevronRight size={20} className="-rotate-90" />
      </span>

      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-sm bg-black/45 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
        <Orbit size={13} /> 360° · Drag to look around
      </span>
      <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-white px-3 py-1.5 text-[11px] font-semibold text-forest shadow sm:px-4 sm:py-2 sm:text-xs">
        Example of a virtual tour
      </span>
    </div>
  );
}
