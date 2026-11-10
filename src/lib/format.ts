import { site } from "@/config/site";

export function formatPrice(from: number | null, to: number | null): string | null {
  const fmt = (n: number) => `${site.currencySymbol}${Math.round(n).toLocaleString("en-ZM")}`;
  if (from != null && to != null && to !== from) return `${fmt(from)} – ${fmt(to)}`;
  if (from != null) return `From ${fmt(from)}`;
  if (to != null) return `Up to ${fmt(to)}`;
  return null;
}

export function formatCapacity(min: number | null, max: number | null): string | null {
  if (min != null && max != null) return `${min}–${max} guests`;
  if (max != null) return `Up to ${max} guests`;
  if (min != null) return `${min}+ guests`;
  return null;
}

export function whatsappLink(number: string | null | undefined, text?: string): string | null {
  if (!number) return null;
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${number}${q}`;
}

/** Directions link that needs no map SDK. Prefers coordinates, falls back to the address. */
export function mapsLink(v: { latitude: number | null; longitude: number | null; address: string | null; name: string }) {
  const dest = v.latitude != null && v.longitude != null ? `${v.latitude},${v.longitude}` : [v.name, v.address].filter(Boolean).join(", ");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}

export function telLink(phone: string | null | undefined) {
  return phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;
}
