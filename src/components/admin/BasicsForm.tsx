"use client";

import { useActionState, useState } from "react";
import { CATEGORY_FIELDS, detailToInput } from "@/config/category-fields";
import { saveVenue, type AdminFormState } from "@/lib/actions/venues";
import { slugify } from "@/lib/slug";
import type { Amenity, Category, Location } from "@/lib/types";

export type EditableVenue = {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  location_id: string | null;
  short_description: string | null;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  website: string | null;
  price_from: number | null;
  price_to: number | null;
  capacity_min: number | null;
  capacity_max: number | null;
  details: Record<string, unknown>;
  featured: boolean;
  verified: boolean;
};

const input = "w-full rounded-sm border border-line bg-white px-3 py-2.5 text-sm focus:border-forest focus:outline-none";
const labelCls = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted";

function Field({ label, htmlFor, error, hint, children, className = "" }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelCls}>{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export function BasicsForm({
  venue,
  categories,
  locations,
  amenities,
  amenityIds,
}: {
  venue: EditableVenue | null;
  categories: Category[];
  locations: Location[];
  amenities: Amenity[];
  amenityIds: string[];
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(saveVenue, {});
  const [name, setName] = useState(venue?.name ?? "");
  const [slug, setSlug] = useState(venue?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!venue);
  const [categoryId, setCategoryId] = useState(venue?.category_id ?? "");
  const e = state.errors ?? {};

  const schema = categories.find((c) => c.id === categoryId)?.detail_schema ?? null;
  const detailFields = (schema && CATEGORY_FIELDS[schema]) || [];

  return (
    <form action={action} className="space-y-10" noValidate>
      {venue && <input type="hidden" name="id" value={venue.id} />}

      <section aria-labelledby="basics" className="space-y-5">
        <h3 id="basics" className="font-display text-xl">Basic information</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Venue name" htmlFor="name" error={e.name} className="sm:col-span-2">
            <input
              id="name"
              name="name"
              value={name}
              onChange={(ev) => {
                setName(ev.target.value);
                if (!slugTouched) setSlug(slugify(ev.target.value));
              }}
              className={input}
            />
          </Field>
          <Field label="Web address" htmlFor="slug" error={e.slug} hint={`/places/${slug || "venue-name"}${venue ? " (changing this breaks old links)" : ""}`} className="sm:col-span-2">
            <input id="slug" name="slug" value={slug} onChange={(ev) => { setSlug(ev.target.value); setSlugTouched(true); }} className={input} />
          </Field>
          <Field label="Category" htmlFor="category_id" error={e.category_id}>
            <select id="category_id" name="category_id" value={categoryId} onChange={(ev) => setCategoryId(ev.target.value)} className={input}>
              <option value="">Choose…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Town" htmlFor="location_id" error={e.location_id}>
            <select id="location_id" name="location_id" defaultValue={venue?.location_id ?? ""} className={input}>
              <option value="">Choose…</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Short description" htmlFor="short_description" error={e.short_description} hint="One or two sentences shown on cards (max 200 characters)." className="sm:col-span-2">
            <textarea id="short_description" name="short_description" rows={2} maxLength={200} defaultValue={venue?.short_description ?? ""} className={input} />
          </Field>
          <Field label="Full description" htmlFor="description" error={e.description} hint="Leave a blank line between paragraphs." className="sm:col-span-2">
            <textarea id="description" name="description" rows={7} defaultValue={venue?.description ?? ""} className={input} />
          </Field>
        </div>
      </section>

      <section aria-labelledby="contact" className="space-y-5">
        <h3 id="contact" className="font-display text-xl">Contact and location</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Address" htmlFor="address" error={e.address} className="sm:col-span-2">
            <input id="address" name="address" defaultValue={venue?.address ?? ""} className={input} />
          </Field>
          <Field label="Latitude" htmlFor="latitude" error={e.latitude} hint="Optional. Right-click the place in Google Maps to copy it.">
            <input id="latitude" name="latitude" inputMode="decimal" defaultValue={venue?.latitude ?? ""} className={input} />
          </Field>
          <Field label="Longitude" htmlFor="longitude" error={e.longitude}>
            <input id="longitude" name="longitude" inputMode="decimal" defaultValue={venue?.longitude ?? ""} className={input} />
          </Field>
          <Field label="Phone" htmlFor="phone" error={e.phone}>
            <input id="phone" name="phone" type="tel" defaultValue={venue?.phone ?? ""} className={input} />
          </Field>
          <Field label="WhatsApp" htmlFor="whatsapp" error={e.whatsapp} hint="e.g. 0971234567. Saved as +260 automatically.">
            <input id="whatsapp" name="whatsapp" type="tel" defaultValue={venue?.whatsapp ?? ""} className={input} />
          </Field>
          <Field label="Email" htmlFor="email" error={e.email}>
            <input id="email" name="email" type="email" defaultValue={venue?.email ?? ""} className={input} />
          </Field>
          <Field label="Website" htmlFor="website" error={e.website}>
            <input id="website" name="website" defaultValue={venue?.website ?? ""} placeholder="https://" className={input} />
          </Field>
        </div>
      </section>

      <section aria-labelledby="pricing" className="space-y-5">
        <h3 id="pricing" className="font-display text-xl">Pricing and capacity</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price from (K)" htmlFor="price_from" error={e.price_from} hint="Only add prices you have confirmed.">
            <input id="price_from" name="price_from" inputMode="decimal" defaultValue={venue?.price_from ?? ""} className={input} />
          </Field>
          <Field label="Price to (K)" htmlFor="price_to" error={e.price_to}>
            <input id="price_to" name="price_to" inputMode="decimal" defaultValue={venue?.price_to ?? ""} className={input} />
          </Field>
          <Field label="Minimum guests" htmlFor="capacity_min" error={e.capacity_min}>
            <input id="capacity_min" name="capacity_min" inputMode="numeric" defaultValue={venue?.capacity_min ?? ""} className={input} />
          </Field>
          <Field label="Maximum guests" htmlFor="capacity_max" error={e.capacity_max}>
            <input id="capacity_max" name="capacity_max" inputMode="numeric" defaultValue={venue?.capacity_max ?? ""} className={input} />
          </Field>
        </div>
      </section>

      {detailFields.length > 0 && (
        <section aria-labelledby="details" className="space-y-5">
          <h3 id="details" className="font-display text-xl">Category details</h3>
          <div className="grid gap-5 sm:grid-cols-2">
            {detailFields.map((f) => {
              const id = `detail_${f.key}`;
              const val = detailToInput(f.kind, venue?.details?.[f.key]);
              return (
                <Field key={`${schema}-${f.key}`} label={f.label} htmlFor={id} hint={f.hint} className={f.kind === "textarea" ? "sm:col-span-2" : ""}>
                  {f.kind === "textarea" ? (
                    <textarea id={id} name={id} rows={3} defaultValue={val} className={input} />
                  ) : f.kind === "bool" ? (
                    <select id={id} name={id} defaultValue={val} className={input}>
                      <option value="">Not specified</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  ) : (
                    <input id={id} name={id} inputMode={f.kind === "number" ? "decimal" : undefined} defaultValue={val} className={input} />
                  )}
                </Field>
              );
            })}
          </div>
        </section>
      )}

      {amenities.length > 0 && (
        <section aria-labelledby="facilities" className="space-y-4">
          <h3 id="facilities" className="font-display text-xl">Facilities and amenities</h3>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {amenities.map((a) => (
              <label key={a.id} className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" name="amenity" value={a.id} defaultChecked={amenityIds.includes(a.id)} className="h-4 w-4 accent-[#24402f]" />
                {a.name}
              </label>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="flags" className="space-y-3">
        <h3 id="flags" className="font-display text-xl">Flags</h3>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="featured" defaultChecked={venue?.featured} className="h-4 w-4 accent-[#24402f]" />
          Featured (shown on the homepage and first in the directory)
        </label>
        <label className="flex items-center gap-2.5 text-sm">
          <input type="checkbox" name="verified" defaultChecked={venue?.verified} className="h-4 w-4 accent-[#24402f]" />
          I have verified these details with the venue
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="rounded-sm bg-forest px-7 py-3 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60">
          {pending ? "Saving…" : venue ? "Save details" : "Save and continue to photos"}
        </button>
        {state.message && (
          <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-forest" : "text-red-700"}`}>{state.message}</p>
        )}
      </div>
    </form>
  );
}
