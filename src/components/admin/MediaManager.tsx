"use client";

import Image from "next/image";
import { useActionState, useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Star, Trash2 } from "lucide-react";
import { addImage, addVideo, deleteMedia, moveMedia, setFeaturedImage, updateMediaMeta } from "@/lib/actions/media";
import type { AdminFormState } from "@/lib/actions/venues";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import type { VenueMedia } from "@/lib/types";

const MAX_EDGE = 2000; // pixels on the longest side
const QUALITY = 0.82;

/** Resize and convert to WebP in the browser so uploads are small even on slow connections. */
async function toWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not process this image.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/webp", QUALITY));
  if (!blob) throw new Error("Could not convert the image.");
  return blob;
}

export function MediaManager({ venueId, venueName, media }: { venueId: string; venueName: string; media: VenueMedia[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();
  const [videoState, videoAction, videoPending] = useActionState<AdminFormState, FormData>(addVideo.bind(null, venueId), {});

  const images = media.filter((m) => m.media_type === "image");
  const videos = media.filter((m) => m.media_type === "video");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    const supabase = createBrowserSupabase();
    let done = 0;
    const failures: string[] = [];
    for (const file of Array.from(files)) {
      setStatus(`Uploading ${done + 1} of ${files.length}…`);
      try {
        if (!file.type.startsWith("image/")) throw new Error("not an image");
        const blob = await toWebp(file);
        const path = `venues/${venueId}/${crypto.randomUUID()}.webp`;
        const { error } = await supabase.storage.from("venue-media").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (error) throw new Error(error.message);
        const url = supabase.storage.from("venue-media").getPublicUrl(path).data.publicUrl;
        const res = await addImage(venueId, url, venueName);
        if (!res.ok) throw new Error(res.message ?? "could not save");
        done++;
      } catch (err) {
        failures.push(`${file.name}: ${err instanceof Error ? err.message : "failed"}`);
      }
    }
    setBusy(false);
    setStatus(failures.length ? `${done} uploaded. Failed: ${failures.join("; ")}` : `${done} photo${done === 1 ? "" : "s"} uploaded.`);
    if (fileRef.current) fileRef.current.value = "";
  }

  const small = "rounded-sm border border-line p-1.5 hover:bg-sand disabled:opacity-40";

  return (
    <div className="space-y-8">
      <div>
        <label htmlFor="photos" className="block text-xs font-semibold uppercase tracking-[0.14em] text-muted">Add photos</label>
        <input
          ref={fileRef}
          id="photos"
          type="file"
          accept="image/*"
          multiple
          disabled={busy}
          onChange={(e) => onFiles(e.target.files)}
          className="mt-2 block w-full text-sm file:mr-4 file:rounded-sm file:border-0 file:bg-forest file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white"
        />
        <p className="mt-2 text-xs text-muted">Photos are resized and converted to a small WebP file before upload, so large phone photos are fine. The first photo becomes the featured image.</p>
        {status && <p role="status" className="mt-2 text-sm text-forest">{status}</p>}
      </div>

      {images.length === 0 ? (
        <p className="rounded-sm border border-dashed border-line p-6 text-center text-sm text-muted">No photos yet.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {images.map((m, i) => (
            <li key={m.id} className="rounded-sm border border-line bg-white p-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-sand">
                <Image src={m.media_url} alt={m.alt_text ?? ""} fill sizes="(min-width:640px) 25vw, 100vw" className="object-cover" />
                {m.is_featured && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-sm bg-bronze px-2 py-1 text-[11px] font-semibold uppercase text-white">
                    <Star size={11} /> Featured
                  </span>
                )}
              </div>
              <form
                action={(fd) => start(async () => updateMediaMeta(m.id, venueId, fd))}
                className="mt-3 space-y-2"
              >
                <input name="caption" defaultValue={m.caption ?? ""} placeholder="Caption (optional)" aria-label="Caption" className="w-full rounded-sm border border-line px-2.5 py-2 text-sm" />
                <input name="alt_text" defaultValue={m.alt_text ?? ""} placeholder="Describe the photo (alt text)" aria-label="Alt text" className="w-full rounded-sm border border-line px-2.5 py-2 text-sm" />
                <div className="flex items-center gap-1.5">
                  <button type="submit" disabled={pending} className="rounded-sm border border-line px-3 py-1.5 text-xs hover:bg-sand">Save text</button>
                  <span className="flex-1" />
                  <button type="button" aria-label="Move earlier" disabled={pending || i === 0} onClick={() => start(() => moveMedia(m.id, venueId, "up"))} className={small}><ArrowUp size={14} /></button>
                  <button type="button" aria-label="Move later" disabled={pending || i === images.length - 1} onClick={() => start(() => moveMedia(m.id, venueId, "down"))} className={small}><ArrowDown size={14} /></button>
                  {!m.is_featured && (
                    <button type="button" aria-label="Set as featured" title="Set as featured" disabled={pending} onClick={() => start(() => setFeaturedImage(m.id, venueId))} className={small}><Star size={14} /></button>
                  )}
                  <button
                    type="button"
                    aria-label="Remove photo"
                    disabled={pending}
                    onClick={() => window.confirm("Remove this photo?") && start(() => deleteMedia(m.id, venueId))}
                    className={`${small} text-red-700`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-line pt-6">
        <h4 className="text-sm font-semibold">Video links (optional)</h4>
        <p className="mt-1 text-xs text-muted">Paste a YouTube or Vimeo link. Videos never autoplay.</p>
        {videos.length > 0 && (
          <ul className="mt-3 space-y-2 text-sm">
            {videos.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 border-b border-line pb-2">
                <span className="truncate">{v.caption ?? v.media_url}</span>
                <button type="button" disabled={pending} onClick={() => start(() => deleteMedia(v.id, venueId))} className="text-xs text-red-700 hover:underline">Remove</button>
              </li>
            ))}
          </ul>
        )}
        <form action={videoAction} className="mt-3 flex flex-wrap gap-2">
          <input name="video_url" placeholder="https://" aria-label="Video link" className="min-w-0 flex-1 rounded-sm border border-line px-3 py-2 text-sm" />
          <input name="caption" placeholder="Label (optional)" aria-label="Video label" className="w-40 rounded-sm border border-line px-3 py-2 text-sm" />
          <button type="submit" disabled={videoPending} className="rounded-sm border border-forest px-4 py-2 text-sm font-semibold text-forest hover:bg-forest hover:text-white">Add</button>
        </form>
        {videoState.message && <p role={videoState.ok ? "status" : "alert"} className={`mt-2 text-sm ${videoState.ok ? "text-forest" : "text-red-700"}`}>{videoState.message}</p>}
      </div>
    </div>
  );
}
