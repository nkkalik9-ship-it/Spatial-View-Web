/**
 * Renders the category-specific `details` JSON. Each category defines its own labelled fields;
 * unknown keys are ignored and empty values are never shown.
 */
type Field = { key: string; label: string };

const FIELDS: Record<string, Field[]> = {
  hotel: [
    { key: "rooms", label: "Rooms" },
    { key: "star_rating", label: "Star rating" },
    { key: "room_types", label: "Room types" },
    { key: "check_in", label: "Check-in" },
    { key: "check_out", label: "Check-out" },
  ],
  real_estate: [
    { key: "property_type", label: "Property type" },
    { key: "listing_type", label: "For sale / rent" },
    { key: "bedrooms", label: "Bedrooms" },
    { key: "bathrooms", label: "Bathrooms" },
    { key: "floor_area_sqm", label: "Floor area (m²)" },
    { key: "plot_size_sqm", label: "Plot size (m²)" },
  ],
  wedding: [
    { key: "packages", label: "Packages" },
    { key: "catering", label: "Catering available" },
    { key: "gardens", label: "Gardens" },
    { key: "accommodation", label: "On-site accommodation" },
  ],
  event: [
    { key: "event_types", label: "Suitable for" },
    { key: "indoor_outdoor", label: "Indoor / outdoor" },
    { key: "catering", label: "Catering available" },
  ],
  conference: [
    { key: "rooms", label: "Meeting rooms" },
    { key: "seating", label: "Seating arrangements" },
    { key: "equipment", label: "Equipment" },
  ],
  education: [
    { key: "institution_type", label: "Type" },
    { key: "faculties", label: "Faculties" },
    { key: "programmes", label: "Programmes" },
    { key: "campus_facilities", label: "Campus facilities" },
  ],
  gallery: [
    { key: "exhibitions", label: "Current exhibitions" },
    { key: "artworks", label: "Notable artworks" },
    { key: "opening_hours", label: "Opening hours" },
  ],
  small_business: [
    { key: "business_type", label: "Business type" },
    { key: "opening_hours", label: "Opening hours" },
  ],
};

function show(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value)) return value.length ? value.map(String).join(", ") : null;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export function CategoryDetails({ schema, details }: { schema: string | null; details: Record<string, unknown> }) {
  const fields = (schema && FIELDS[schema]) || [];
  const rows = fields.map((f) => ({ label: f.label, value: show(details[f.key]) })).filter((r) => r.value);
  if (!rows.length) return null;
  return (
    <section>
      <h2 className="font-display text-2xl">Details</h2>
      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="border-b border-line pb-3">
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{r.label}</dt>
            <dd className="mt-1 text-sm text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export { FIELDS as CATEGORY_FIELDS };
