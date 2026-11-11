"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import type { AdminFormState } from "@/lib/actions/venues";

function refresh(venueId: string) {
  revalidatePath("/", "layout");
  revalidatePath(`/admin/venues/${venueId}`);
}

const BUCKET_MARKER = "/venue-media/";
const pathFromUrl = (url: string) => (url.includes(BUCKET_MARKER) ? url.split(BUCKET_MARKER)[1] : null);

/** Keep venues.featured_image in step with the media row flagged is_featured. */
async function syncFeatured(venueId: string) {
  const { supabase } = await requireAdmin();
  const { data: media } = await supabase
    .from("venue_media")
    .select("id, media_url, is_featured, display_order")
    .eq("venue_id", venueId)
    .eq("media_type", "image")
    .order("display_order");
  const list = media ?? [];
  let featured = list.find((m) => m.is_featured);
  if (!featured && list[0]) {
    featured = list[0];
    await supabase.from("venue_media").update({ is_featured: true }).eq("id", featured.id);
  }
  await supabase.from("venues").update({ featured_image: featured?.media_url ?? null }).eq("id", venueId);
}

/** Called after the browser has uploaded a photo to storage. Records it against the venue. */
export async function addImage(venueId: string, url: string, alt: string): Promise<AdminFormState> {
  const { supabase } = await requireAdmin();
  const ok = z.string().uuid().safeParse(venueId).success && url.includes(`${BUCKET_MARKER}venues/${venueId}/`);
  if (!ok) return { ok: false, message: "Invalid upload." };

  const { data: last } = await supabase.from("venue_media").select("display_order").eq("venue_id", venueId).order("display_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("venue_media").insert({
    venue_id: venueId,
    media_url: url,
    media_type: "image",
    alt_text: alt.slice(0, 200) || null,
    display_order: (last?.display_order ?? -1) + 1,
  });
  if (error) return { ok: false, message: error.message };
  await syncFeatured(venueId);
  refresh(venueId);
  return { ok: true };
}

const videoSchema = z.string().trim().url().refine((u) => u.startsWith("https://"), "Use a link starting with https://");

export async function addVideo(venueId: string, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const { supabase } = await requireAdmin();
  const parsed = videoSchema.safeParse(fd.get("video_url"));
  if (!parsed.success) return { ok: false, message: "Enter a full video link starting with https://" };
  const { data: last } = await supabase.from("venue_media").select("display_order").eq("venue_id", venueId).order("display_order", { ascending: false }).limit(1).maybeSingle();
  const { error } = await supabase.from("venue_media").insert({
    venue_id: venueId,
    media_url: parsed.data,
    media_type: "video",
    caption: (fd.get("caption") ?? "").toString().slice(0, 200) || null,
    display_order: (last?.display_order ?? -1) + 1,
  });
  if (error) return { ok: false, message: error.message };
  refresh(venueId);
  return { ok: true, message: "Video link added." };
}

export async function updateMediaMeta(mediaId: string, venueId: string, fd: FormData) {
  const { supabase } = await requireAdmin();
  await supabase
    .from("venue_media")
    .update({
      caption: (fd.get("caption") ?? "").toString().slice(0, 200) || null,
      alt_text: (fd.get("alt_text") ?? "").toString().slice(0, 200) || null,
    })
    .eq("id", mediaId);
  refresh(venueId);
}

export async function setFeaturedImage(mediaId: string, venueId: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("venue_media").update({ is_featured: false }).eq("venue_id", venueId);
  await supabase.from("venue_media").update({ is_featured: true }).eq("id", mediaId).eq("venue_id", venueId);
  await syncFeatured(venueId);
  refresh(venueId);
}

export async function moveMedia(mediaId: string, venueId: string, dir: "up" | "down") {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("venue_media").select("id, display_order").eq("venue_id", venueId).order("display_order").order("created_at");
  const list = data ?? [];
  const i = list.findIndex((m) => m.id === mediaId);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  // Rewrite a clean 0..n order so ties can never cause odd results.
  await Promise.all(list.map((m, idx) => supabase.from("venue_media").update({ display_order: idx }).eq("id", m.id)));
  refresh(venueId);
}

export async function deleteMedia(mediaId: string, venueId: string) {
  const { supabase } = await requireAdmin();
  const { data: m } = await supabase.from("venue_media").select("media_url, media_type, is_featured").eq("id", mediaId).eq("venue_id", venueId).maybeSingle();
  if (!m) return;
  if (m.media_type === "image") {
    const path = pathFromUrl(m.media_url);
    if (path) await supabase.storage.from("venue-media").remove([path]);
  }
  await supabase.from("venue_media").delete().eq("id", mediaId);
  // If the tour preview pointed at this photo, clear it.
  await supabase.from("venues").update({ tour_preview_image: null }).eq("id", venueId).eq("tour_preview_image", m.media_url);
  await syncFeatured(venueId);
  refresh(venueId);
}
