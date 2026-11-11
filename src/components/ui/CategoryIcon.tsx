import {
  Frame,
  GraduationCap,
  Heart,
  Hotel,
  House,
  MapPin,
  PartyPopper,
  Presentation,
  Store,
  type LucideIcon,
} from "lucide-react";

/** Maps a category's detail_schema to an icon. Unknown or missing schemas get a generic pin. */
const ICONS: Record<string, LucideIcon> = {
  hotel: Hotel,
  real_estate: House,
  wedding: Heart,
  event: PartyPopper,
  conference: Presentation,
  education: GraduationCap,
  gallery: Frame,
  small_business: Store,
};

export function CategoryIcon({ schema, size = 24, className }: { schema: string | null | undefined; size?: number; className?: string }) {
  const Icon = (schema && ICONS[schema]) || MapPin;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
