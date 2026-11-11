"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveTour, type AdminFormState } from "@/lib/actions/venues";
import type { VenueMedia } from "@/lib/types";

const input = "w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm focus:border-forest focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted";

const options = [
  { value: "none", label: "No tour", help: "The listing shows photos and information only." },
  { value: "kuula", label: "Kuula 360° tour", help: "Paste the Kuula share link (starts with https://kuula.co/)." },
  { value: "street_view", label: "Google Street View", help: "Paste a Google Maps / Street View link. Only Google's embed links can show inside the page; others open in a new tab." },
  { value: "external", label: "Other virtual tour", help: "Paste any https:// link to the tour. If the host blocks embedding, visitors can still open it in a new tab." },
];

export function TourForm({
  venueId,
  tourType,
  tourUrl,
  previewImage,
  images,
}: {
  venueId: string;
  tourType: string;
  tourUrl: string | null;
  previewImage: string | null;
  images: VenueMedia[];
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(saveTour, {});
  const [type, setType] = useState(tourType);
  const e = state.errors ?? {};
  const help = options.find((o) => o.value === type)?.help;

  return (
    <form action={action} className="space-y-5" noValidate>
      <input type="hidden" name="id" value={venueId} />
      <fieldset>
        <legend className={labelCls}>Tour type</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((o) => (
            <label key={o.value} className={`flex cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2.5 text-sm ${type === o.value ? "border-forest bg-forest/5" : "border-line bg-white"}`}>
              <input type="radio" name="tour_type" value={o.value} checked={type === o.value} onChange={() => setType(o.value)} className="accent-[#24402f]" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      {type !== "none" && (
        <>
          <div>
            <label htmlFor="tour_url" className={labelCls}>Tour link</label>
            <input id="tour_url" name="tour_url" defaultValue={tourUrl ?? ""} placeholder="https://" className={input} aria-invalid={!!e.tour_url} />
            {help && !e.tour_url && <p className="mt-1 text-xs text-muted">{help}</p>}
            {e.tour_url && <p className="mt-1 text-xs text-red-700">{e.tour_url}</p>}
          </div>
          <div>
            <label htmlFor="tour_preview_image" className={labelCls}>Preview image</label>
            <select id="tour_preview_image" name="tour_preview_image" defaultValue={previewImage ?? ""} className={input}>
              <option value="">Use the featured photo</option>
              {images.map((m, i) => (
                <option key={m.id} value={m.media_url}>{m.caption || m.alt_text || `Photo ${i + 1}`}{m.is_featured ? " (featured)" : ""}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-muted">This image is shown until a visitor taps &ldquo;Explore virtual tour&rdquo;. Upload a screenshot of the tour in step 2 to use it here.</p>
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="rounded-sm bg-forest px-7 py-3 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60">
          {pending ? "Saving…" : "Save tour"}
        </button>
        {tourType !== "none" && tourUrl && (
          <Link href={`/admin/venues/${venueId}/preview`} target="_blank" className="text-sm font-semibold text-forest hover:underline">Preview the tour ↗</Link>
        )}
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-forest" : "text-red-700"}`}>{state.message}</p>}
      </div>
    </form>
  );
}
