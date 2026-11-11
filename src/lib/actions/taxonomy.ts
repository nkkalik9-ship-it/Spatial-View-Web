"use server";

import { revalidatePath } from "next/cache";
import { CATEGORY_FIELDS } from "@/config/category-fields";
import { requireAdmin } from "@/lib/auth";
import { SLUG_RE, slugify } from "@/lib/slug";
import type { AdminFormState } from "@/lib/actions/venues";

export type TaxonomyKind = "categories" | "locations" | "amenities";
const KINDS: TaxonomyKind[] = ["categories", "locations", "amenities"];
const str = (fd: FormData, k: string) => (fd.get(k) ?? "").toString().trim();

export async function saveTaxonomy(kind: TaxonomyKind, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  if (!KINDS.includes(kind)) return { ok: false, message: "Unknown type." };
  const { supabase } = await requireAdmin();

  const id = str(fd, "id") || null;
  const name = str(fd, "name");
  if (name.length < 2 || name.length > 100) return { ok: false, message: "Enter a name (2 to 100 characters)." };
  const slug = (str(fd, "slug") || slugify(name)).toLowerCase();
  if (!SLUG_RE.test(slug)) return { ok: false, message: "Web address: use lowercase letters, numbers and dashes only." };

  let row: Record<string, unknown> = { name, slug };
  if (kind === "categories") {
    const schema = str(fd, "detail_schema");
    if (schema && !CATEGORY_FIELDS[schema]) return { ok: false, message: "Unknown detail type." };
    const parent = str(fd, "parent_id");
    if (parent && parent === id) return { ok: false, message: "A category cannot be its own parent." };
    row = { ...row, description: str(fd, "description").slice(0, 500) || null, detail_schema: schema || null, parent_id: parent || null };
  }
  if (kind === "locations") row = { ...row, province: str(fd, "province").slice(0, 80) || null };

  const q = id ? supabase.from(kind).update(row).eq("id", id) : supabase.from(kind).insert(row);
  const { error } = await q;
  if (error) {
    return { ok: false, message: error.code === "23505" ? "That name or web address already exists." : error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: id ? "Saved." : "Added." };
}

export async function deleteTaxonomy(kind: TaxonomyKind, id: string): Promise<AdminFormState> {
  if (!KINDS.includes(kind)) return { ok: false, message: "Unknown type." };
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from(kind).delete().eq("id", id);
  if (error) {
    // 23503 = foreign key violation: still used by listings.
    return { ok: false, message: error.code === "23503" ? "This is still used by one or more listings. Move those listings first." : error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Deleted." };
}
