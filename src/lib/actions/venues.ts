"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CATEGORY_FIELDS, parseDetailValue } from "@/config/category-fields";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { tourSchema, venueSchema } from "@/lib/validation/venue";

export type AdminFormState = { ok?: boolean; message?: string; errors?: Record<string, string> };

function refreshPublic() {
  // Public pages are cached for a few minutes; this makes admin changes show immediately.
  revalidatePath("/", "layout");
}

function zodErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const i of issues) errors[String(i.path[0] ?? "form")] ??= i.message;
  return errors;
}

const str = (fd: FormData, k: string) => (fd.get(k) ?? "").toString();

/** Create or update the basics + category details + amenities (steps 1 and 2 of the editor). */
export async function saveVenue(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const { supabase } = await requireAdmin();
  const id = str(fd, "id") || null;

  const raw = {
    name: str(fd, "name"),
    slug: str(fd, "slug") || slugify(str(fd, "name")),
    category_id: str(fd, "category_id"),
    location_id: str(fd, "location_id"),
    short_description: str(fd, "short_description"),
    description: str(fd, "description"),
    address: str(fd, "address"),
    latitude: str(fd, "latitude"),
    longitude: str(fd, "longitude"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    whatsapp: str(fd, "whatsapp"),
    website: str(fd, "website"),
    price_from: str(fd, "price_from"),
    price_to: str(fd, "price_to"),
    capacity_min: str(fd, "capacity_min"),
    capacity_max: str(fd, "capacity_max"),
    featured: fd.get("featured") === "on",
    verified: fd.get("verified") === "on",
  };
  const parsed = venueSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: zodErrors(parsed.error.issues) };
  const v = parsed.data;

  // Category-specific details: read only the fields that belong to the chosen category.
  const { data: cat } = await supabase.from("categories").select("detail_schema").eq("id", v.category_id).maybeSingle();
  const details: Record<string, unknown> = {};
  for (const f of (cat?.detail_schema && CATEGORY_FIELDS[cat.detail_schema]) || []) {
    const val = parseDetailValue(f.kind, str(fd, `detail_${f.key}`));
    if (val !== undefined) details[f.key] = val;
  }

  // Slug must be unique (ignoring this venue itself).
  const { data: clash } = await supabase.from("venues").select("id").eq("slug", v.slug).maybeSingle();
  if (clash && clash.id !== id) return { ok: false, message: "That web address is already used by another listing.", errors: { slug: "Already in use. Try another." } };

  const row = {
    name: v.name,
    slug: v.slug,
    category_id: v.category_id,
    location_id: v.location_id ?? null,
    short_description: v.short_description ?? null,
    description: v.description ?? null,
    address: v.address ?? null,
    latitude: v.latitude ?? null,
    longitude: v.longitude ?? null,
    phone: v.phone ?? null,
    email: v.email ?? null,
    whatsapp: v.whatsapp ?? null,
    website: v.website ?? null,
    price_from: v.price_from ?? null,
    price_to: v.price_to ?? null,
    capacity_min: v.capacity_min ?? null,
    capacity_max: v.capacity_max ?? null,
    details,
    featured: v.featured,
    verified: v.verified,
    last_verified_at: v.verified ? new Date().toISOString() : null,
  };

  let venueId = id;
  if (id) {
    const { error } = await supabase.from("venues").update(row).eq("id", id);
    if (error) return { ok: false, message: `Could not save: ${error.message}` };
  } else {
    const { data, error } = await supabase.from("venues").insert({ ...row, publication_status: "draft" }).select("id").single();
    if (error || !data) return { ok: false, message: `Could not create the listing: ${error?.message ?? "unknown error"}` };
    venueId = data.id;
  }

  // Replace amenity links.
  const amenityIds = fd.getAll("amenity").map(String).filter(Boolean);
  await supabase.from("venue_amenities").delete().eq("venue_id", venueId!);
  if (amenityIds.length) {
    const { error } = await supabase.from("venue_amenities").insert(amenityIds.map((amenity_id) => ({ venue_id: venueId!, amenity_id })));
    if (error) return { ok: false, message: `Saved, but facilities failed: ${error.message}` };
  }

  refreshPublic();
  if (!id) redirect(`/admin/venues/${venueId}?created=1#media`);
  return { ok: true, message: "Saved." };
}

/** Step 4: tour type, link and preview image. */
export async function saveTour(_prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const { supabase } = await requireAdmin();
  const id = str(fd, "id");
  if (!id) return { ok: false, message: "Save the listing first." };

  const parsed = tourSchema.safeParse({
    tour_type: str(fd, "tour_type") || "none",
    tour_url: str(fd, "tour_url"),
    tour_preview_image: str(fd, "tour_preview_image"),
  });
  if (!parsed.success) return { ok: false, message: "Please fix the tour details.", errors: zodErrors(parsed.error.issues) };
  const t = parsed.data;

  const { error } = await supabase
    .from("venues")
    .update({
      tour_type: t.tour_type,
      tour_url: t.tour_type === "none" ? null : t.tour_url ?? null,
      tour_preview_image: t.tour_type === "none" ? null : t.tour_preview_image ?? null,
    })
    .eq("id", id);
  if (error) return { ok: false, message: `Could not save the tour: ${error.message}` };
  refreshPublic();
  return { ok: true, message: "Tour saved." };
}

/** Step 5: publish, unpublish or archive. Publishing checks the minimum required fields. */
export async function setStatus(id: string, status: "draft" | "published" | "archived" | "private"): Promise<AdminFormState> {
  const { supabase } = await requireAdmin();
  const { data: v } = await supabase
    .from("venues")
    .select("name, category_id, location_id, featured_image, tour_available, published_at")
    .eq("id", id)
    .maybeSingle();
  if (!v) return { ok: false, message: "Listing not found." };

  if (status === "published") {
    const missing: string[] = [];
    if (!v.name) missing.push("name");
    if (!v.category_id) missing.push("category");
    if (!v.location_id) missing.push("town");
    if (!v.featured_image) missing.push("a featured photo");
    if (missing.length) return { ok: false, message: `Before publishing, add: ${missing.join(", ")}.` };
  }

  // Private listings are lighter: a town and a featured photo are not required.
  if (status === "private") {
    const missing: string[] = [];
    if (!v.name) missing.push("name");
    if (!v.category_id) missing.push("category");
    if (!v.featured_image && !v.tour_available) missing.push("at least one photo or a virtual tour");
    if (missing.length) return { ok: false, message: `Before making this private, add: ${missing.join(", ")}.` };
  }

  const { error } = await supabase
    .from("venues")
    .update({ publication_status: status, published_at: status === "published" ? v.published_at ?? new Date().toISOString() : v.published_at })
    .eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshPublic();
  revalidatePath("/admin", "layout");
  return { ok: true, message:
      status === "published" ? "Published."
      : status === "archived" ? "Archived."
      : status === "private" ? "Made private. Create a share link in the next section."
      : "Moved to drafts." };
}

export async function toggleFeatured(id: string, featured: boolean) {
  const { supabase } = await requireAdmin();
  await supabase.from("venues").update({ featured }).eq("id", id);
  refreshPublic();
  revalidatePath("/admin/venues");
}

/** Permanently delete a listing and its stored photos. Archive is the safer option. */
export async function deleteVenue(id: string) {
  const { supabase } = await requireAdmin();
  const { data: files } = await supabase.storage.from("venue-media").list(`venues/${id}`, { limit: 500 });
  if (files?.length) await supabase.storage.from("venue-media").remove(files.map((f) => `venues/${id}/${f.name}`));
  await supabase.from("venues").delete().eq("id", id);
  refreshPublic();
  redirect("/admin/venues");
}
