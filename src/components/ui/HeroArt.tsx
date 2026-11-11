/**
 * Hero backdrop used when there is no real venue photograph yet: a 360° ring motif over layered
 * hills, in the brand colours. Decorative only (aria-hidden). Replaced by a real photo automatically.
 */
export function HeroArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full">
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#182b20" />
          <stop offset="0.6" stopColor="#24402f" />
          <stop offset="1" stopColor="#3a5a43" />
        </linearGradient>
        <radialGradient id="hero-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#b08d57" stopOpacity="0.55" />
          <stop offset="1" stopColor="#b08d57" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height="640" fill="url(#hero-sky)" />
      <circle cx="1130" cy="330" r="260" fill="url(#hero-sun)" />
      <g fill="none" stroke="#e8dfcc" strokeOpacity="0.16">
        {[90, 160, 240, 330, 430].map((r) => (
          <circle key={r} cx="1130" cy="330" r={r} />
        ))}
        <ellipse cx="1130" cy="330" rx="470" ry="120" />
      </g>
      <path d="M0 640 V430 L140 360 L260 420 L420 320 L580 410 L720 350 L900 440 L1060 380 L1240 450 L1440 390 V640 Z" fill="#1d3626" opacity="0.8" />
      <path d="M0 640 V510 L180 450 L340 510 L520 440 L700 520 L900 470 L1100 530 L1280 480 L1440 520 V640 Z" fill="#142a1d" />
    </svg>
  );
}
