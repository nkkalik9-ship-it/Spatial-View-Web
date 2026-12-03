import type { TourType } from "@/config/site";

/**
 * Converts what the admin pasted into a safe embed URL.
 * Returns null when the tour cannot be embedded (the UI then offers "open in new tab" only).
 */
export function getEmbedUrl(type: TourType, url: string | null): string | null {
  if (!url || type === "none") return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^www\./, "");

  if (type === "kuula") {
    // Accept kuula.co/share/... and kuula.co/post/... and ensure embed format
    if (host !== "kuula.co") return null;
    // If it's a /post/ URL, convert to /share/ for cleaner embedding if needed
    if (u.pathname.startsWith("/post/")) {
      const id = u.pathname.replace("/post/", "");
      return `https://kuula.co/share/${id}`;
    }
    return u.toString();
  }
  if (type === "street_view") {
    // Only the official Google embed URL is iframe-able; share links must open externally.
    if (host === "google.com" && u.pathname.startsWith("/maps/embed")) return u.toString();
    return null;
  }
  // External tours: allow embedding, the visitor can always open it in a new tab if the host blocks iframes.
  return u.toString();
}

export const tourLabels: Record<TourType, string> = {
  kuula: "360° virtual tour",
  street_view: "Google Street View",
  external: "Virtual tour",
  none: "",
};
