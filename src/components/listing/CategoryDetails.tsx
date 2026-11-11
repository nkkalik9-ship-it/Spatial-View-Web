import { CATEGORY_FIELDS } from "@/config/category-fields";

/**
 * Renders the category-specific `details` JSON. Each category defines its own labelled fields
 * (see src/config/category-fields.ts); unknown keys are ignored and empty values are never shown.
 */
function show(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value)) return value.length ? value.map(String).join(", ") : null;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export function CategoryDetails({ schema, details }: { schema: string | null; details: Record<string, unknown> }) {
  const fields = (schema && CATEGORY_FIELDS[schema]) || [];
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
