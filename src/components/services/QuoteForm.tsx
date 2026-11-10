"use client";

import { useActionState } from "react";
import { submitQuote } from "@/lib/actions/quote";
import type { FormState } from "@/lib/actions/enquiry";

const initial: FormState = { ok: false, message: "" };

type Opt = { value: string; label: string };

export function QuoteForm({
  categories,
  locations,
  defaultService = "not_sure",
}: {
  categories: Opt[];
  locations: Opt[];
  defaultService?: string;
}) {
  const [state, action, pending] = useActionState(submitQuote, initial);
  const input = "w-full rounded-sm border border-line bg-paper px-3 py-2.5 text-sm focus:border-forest focus:outline-none";
  const label = "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted";
  const err = (k: string) => state.errors?.[k] && <p className="mt-1 text-xs text-red-700">{state.errors[k]}</p>;

  if (state.ok) {
    return <p role="status" className="rounded-sm bg-sand/60 p-6 text-forest">{state.message}</p>;
  }

  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2" noValidate>
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label className={label} htmlFor="q-name">Your name</label>
        <input id="q-name" name="name" autoComplete="name" className={input} />
        {err("name")}
      </div>
      <div>
        <label className={label} htmlFor="q-biz">Business name</label>
        <input id="q-biz" name="business_name" autoComplete="organization" className={input} />
        {err("business_name")}
      </div>
      <div>
        <label className={label} htmlFor="q-email">Email</label>
        <input id="q-email" name="email" type="email" autoComplete="email" className={input} />
        {err("email")}
      </div>
      <div>
        <label className={label} htmlFor="q-phone">Phone / WhatsApp</label>
        <input id="q-phone" name="phone" type="tel" autoComplete="tel" className={input} />
        {err("phone")}
      </div>
      <div>
        <label className={label} htmlFor="q-cat">Business category</label>
        <select id="q-cat" name="category" className={input} defaultValue="">
          <option value="">Select…</option>
          {categories.map((c) => (
            <option key={c.value} value={c.label}>{c.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="q-loc">Location</label>
        <input id="q-loc" name="location" list="q-locs" placeholder="Town" className={input} />
        <datalist id="q-locs">
          {locations.map((l) => (
            <option key={l.value} value={l.label} />
          ))}
        </datalist>
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor="q-service">Service required</label>
        <select id="q-service" name="service_type" className={input} defaultValue={defaultService}>
          <option value="virtual_tour">Premium 360° virtual tour</option>
          <option value="street_view">Google Street View</option>
          <option value="both">Both</option>
          <option value="not_sure">Not sure yet</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className={label} htmlFor="q-msg">Additional message</label>
        <textarea id="q-msg" name="message" rows={5} className={input} />
      </div>
      {state.message && !state.ok && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-sm bg-forest px-8 py-3 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60">
          {pending ? "Sending…" : "Request a quote"}
        </button>
      </div>
    </form>
  );
}
