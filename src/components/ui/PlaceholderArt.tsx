import { CategoryIcon } from "@/components/ui/CategoryIcon";

/**
 * Designed fallback shown wherever a listing, category or town has no photograph yet.
 * Pure SVG and CSS: no image downloads, so it costs nothing on slow connections.
 * Real photos always replace it automatically once uploaded.
 */
const THEMES = [
  { bg: "from-forest to-forest-dark", fg: "text-white" },
  { bg: "from-[#b08d57] to-[#7d5f33]", fg: "text-white" },
  { bg: "from-[#2f5d5a] to-[#1b3a38]", fg: "text-white" },
  { bg: "from-sand to-[#d3c5a4]", fg: "text-forest" },
];

function pick(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

export function PlaceholderArt({
  schema,
  seed,
  caption,
  iconSize = 44,
  className = "",
}: {
  schema?: string | null;
  seed: string;
  caption?: string;
  iconSize?: number;
  className?: string;
}) {
  const h = pick(seed);
  const theme = THEMES[h % THEMES.length];
  // Shift the rings a little per item so a grid of cards does not look copy-pasted.
  const cx = 160 + (h % 80);
  const cy = 120 + ((h >> 3) % 40);

  return (
    <div className={`relative isolate flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg} ${theme.fg} ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full opacity-25">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          {[30, 60, 95, 135, 180, 230].map((r) => (
            <circle key={r} cx={cx} cy={cy} r={r} />
          ))}
          <ellipse cx={cx} cy={cy} rx="230" ry="70" />
          <line x1="0" y1={cy} x2="400" y2={cy} />
        </g>
        <path d="M0 300 L0 238 L70 196 L130 232 L205 170 L285 226 L345 190 L400 224 L400 300 Z" fill="currentColor" opacity="0.35" />
        <path d="M0 300 L0 266 L90 238 L170 270 L260 240 L340 268 L400 250 L400 300 Z" fill="currentColor" opacity="0.5" />
      </svg>
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-[1px]">
          <CategoryIcon schema={schema} size={iconSize * 0.62} />
        </span>
        {caption && <span className="text-[11px] font-medium uppercase tracking-[0.18em] opacity-80">{caption}</span>}
      </div>
    </div>
  );
}
