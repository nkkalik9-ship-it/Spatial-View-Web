/**
 * Category-specific fields. Each category has a `detail_schema` key (set in the categories table)
 * that selects one of these lists. The admin form and the public listing page both read from here,
 * so adding a field to a category is a one-line change.
 *
 * kind: text | textarea | number | list (comma separated) | bool (Yes/No)
 */
export type FieldKind = "text" | "textarea" | "number" | "list" | "bool";
export type DetailField = { key: string; label: string; kind: FieldKind; hint?: string };

export const CATEGORY_FIELDS: Record<string, DetailField[]> = {
  hotel: [
    { key: "rooms", label: "Number of rooms", kind: "number" },
    { key: "star_rating", label: "Star rating", kind: "number" },
    { key: "room_types", label: "Room types", kind: "list", hint: "Separate with commas, e.g. Standard, Deluxe, Suite" },
    { key: "check_in", label: "Check-in time", kind: "text" },
    { key: "check_out", label: "Check-out time", kind: "text" },
  ],
  real_estate: [
    { key: "property_type", label: "Property type", kind: "text", hint: "House, apartment, office, land…" },
    { key: "listing_type", label: "For sale / rent", kind: "text" },
    { key: "bedrooms", label: "Bedrooms", kind: "number" },
    { key: "bathrooms", label: "Bathrooms", kind: "number" },
    { key: "floor_area_sqm", label: "Floor area (m²)", kind: "number" },
    { key: "plot_size_sqm", label: "Plot size (m²)", kind: "number" },
  ],
  wedding: [
    { key: "packages", label: "Packages", kind: "list", hint: "Separate with commas" },
    { key: "catering", label: "Catering available", kind: "bool" },
    { key: "gardens", label: "Gardens", kind: "bool" },
    { key: "accommodation", label: "On-site accommodation", kind: "bool" },
  ],
  event: [
    { key: "event_types", label: "Suitable for", kind: "list", hint: "Parties, launches, workshops…" },
    { key: "indoor_outdoor", label: "Indoor / outdoor", kind: "text" },
    { key: "catering", label: "Catering available", kind: "bool" },
  ],
  conference: [
    { key: "rooms", label: "Number of meeting rooms", kind: "number" },
    { key: "seating", label: "Seating arrangements", kind: "list", hint: "Theatre, classroom, boardroom…" },
    { key: "equipment", label: "Equipment", kind: "list", hint: "Projector, microphones, video conferencing…" },
  ],
  education: [
    { key: "institution_type", label: "Type", kind: "text", hint: "University or college" },
    { key: "faculties", label: "Faculties", kind: "list" },
    { key: "programmes", label: "Programmes", kind: "list" },
    { key: "campus_facilities", label: "Campus facilities", kind: "list" },
  ],
  gallery: [
    { key: "exhibitions", label: "Current exhibitions", kind: "list" },
    { key: "artworks", label: "Notable artworks", kind: "list" },
    { key: "opening_hours", label: "Opening hours", kind: "textarea" },
  ],
  small_business: [
    { key: "business_type", label: "Business type", kind: "text", hint: "Shop, gym, salon, restaurant…" },
    { key: "opening_hours", label: "Opening hours", kind: "textarea" },
  ],
};

/** Turn submitted form text into the JSON value stored in venues.details. Empty values are dropped. */
export function parseDetailValue(kind: FieldKind, raw: string): string | number | boolean | string[] | undefined {
  const v = raw.trim();
  if (!v) return undefined;
  switch (kind) {
    case "number": {
      const n = Number(v);
      return Number.isFinite(n) ? n : undefined;
    }
    case "list": {
      const items = v.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 40);
      return items.length ? items : undefined;
    }
    case "bool":
      return v === "yes" ? true : v === "no" ? false : undefined;
    default:
      return v.slice(0, 2000);
  }
}

/** Value shown back in the admin form input. */
export function detailToInput(kind: FieldKind, value: unknown): string {
  if (value === null || value === undefined) return "";
  if (kind === "bool") return value === true ? "yes" : value === false ? "no" : "";
  if (Array.isArray(value)) return value.join(", ");
  return String(value);
}
