import type { Metadata } from "next";
import { BasicsForm } from "@/components/admin/BasicsForm";
import { requireAdmin } from "@/lib/auth";
import type { Amenity, Category, Location } from "@/lib/types";

export const metadata: Metadata = { title: "New listing" };
export const dynamic = "force-dynamic";

export default async function NewVenuePage() {
  const { supabase } = await requireAdmin();
  const [{ data: categories }, { data: locations }, { data: amenities }] = await Promise.all([
    supabase.from("categories").select("*").order("display_order"),
    supabase.from("locations").select("*").order("display_order"),
    supabase.from("amenities").select("id, name, slug").order("name"),
  ]);

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl">New listing</h1>
      <p className="mt-2 text-sm text-muted">Step 1 of 4. After saving you can add photos, a virtual tour and publish.</p>
      <div className="mt-8 rounded-sm border border-line bg-paper p-6 sm:p-8">
        <BasicsForm
          venue={null}
          categories={(categories ?? []) as Category[]}
          locations={(locations ?? []) as Location[]}
          amenities={(amenities ?? []) as Amenity[]}
          amenityIds={[]}
        />
      </div>
    </div>
  );
}
