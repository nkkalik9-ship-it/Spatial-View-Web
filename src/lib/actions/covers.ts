"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export type CoverScope = "hero" | "category" | "location";

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function folderAndPrefix(scope: CoverScope, slug?: string): { folder: string; prefix: string } | null {
  if (scope === "hero") return { folder: "covers", prefix: "hero--" };
  if (!slug || !SLUG_RE.test(slug)) return null;
  if (scope === "category") return { folder: "covers/categories", prefix: `${slug}--` };
  return { folder: "covers/locations", prefix: `${slug}--` };
}

/** Remove any old cover files for this slot (optionally keeping the newly uploaded file) and revalidate public pages. */
export async function syncCoverUpload(
  scope: CoverScope,
  slug?: string,
  keepPath?: string,
): Promise<{ ok: boolean; message?: string }> {
  const { supabase } = await requireAdmin();
  const target = folderAndPrefix(scope, slug);
  if (!target) return { ok: false, message: "Invalid cover target." };

  const { data: files, error } = await supabase.storage.from("venue-media").list(target.folder, { limit: 100 });
  if (error) return { ok: false, message: error.message };

  const stale = (files ?? [])
    .filter((f) => f.name.startsWith(target.prefix))
    .map((f) => `${target.folder}/${f.name}`)
    .filter((fullPath) => fullPath !== keepPath);

  if (stale.length > 0) {
    await supabase.storage.from("venue-media").remove(stale);
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/covers");
  return { ok: true };
}

/** Delete custom cover override so the site falls back to a venue photo or default artwork. */
export async function removeCover(scope: CoverScope, slug?: string): Promise<{ ok: boolean; message?: string }> {
  return syncCoverUpload(scope, slug);
}
