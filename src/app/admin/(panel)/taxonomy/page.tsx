import type { Metadata } from "next";
import { TaxonomyEditor, type TaxItem } from "@/components/admin/TaxonomyEditor";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Categories & towns" };
export const dynamic = "force-dynamic";

export default async function TaxonomyPage() {
  const { supabase } = await requireAdmin();
  const [{ data: categories }, { data: locations }, { data: amenities }] = await Promise.all([
    supabase.from("categories").select("id, name, slug, description, detail_schema, parent_id").order("display_order"),
    supabase.from("locations").select("id, name, slug, province").order("display_order"),
    supabase.from("amenities").select("id, name, slug").order("name"),
  ]);

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-3xl">Categories, towns and facilities</h1>
        <p className="mt-2 text-sm text-muted">
          These appear in the directory filters and listing forms. The &ldquo;fields&rdquo; setting on a category controls which
          extra information (rooms, bedrooms, seating and so on) you can enter for its listings.
        </p>
      </div>
      <TaxonomyEditor kind="categories" title="Categories" items={(categories ?? []) as TaxItem[]} parents={(categories ?? []) as TaxItem[]} />
      <TaxonomyEditor kind="locations" title="Towns" items={(locations ?? []) as TaxItem[]} />
      <TaxonomyEditor kind="amenities" title="Facilities and amenities" items={(amenities ?? []) as TaxItem[]} />
    </div>
  );
}
