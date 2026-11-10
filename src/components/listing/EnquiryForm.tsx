"use client";

import { useActionState } from "react";
import { submitEnquiry, type FormState } from "@/lib/actions/enquiry";

const initial: FormState = { ok: false, message: "" };

export function EnquiryForm({ venueId, venueName }: { venueId: string; venueName: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const input = "w-full rounded-sm border border-line bg-paper px-3 py-2.5 text-sm focus:border-forest focus:outline-none";

  if (state.ok) {
    return <p role="status" className="rounded-sm bg-sand/60 p-4 text-sm text-forest">{state.message}</p>;
  }

  return (
    <form action={action} className="space-y-3" noValidate>
      <input type="hidden" name="venue_id" value={venueId} />
      {/* Honeypot: hidden from people, tempting for bots */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Leave this empty
          <input name="company_site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div>
        <label htmlFor="enq-name" className="sr-only">Your name</label>
        <input id="enq-name" name="name" placeholder="Your name" className={input} aria-invalid={!!state.errors?.name} />
        {state.errors?.name && <p className="mt-1 text-xs text-red-700">{state.errors.name}</p>}
      </div>
      <div>
        <label htmlFor="enq-email" className="sr-only">Email</label>
        <input id="enq-email" name="email" type="email" placeholder="Email" className={input} aria-invalid={!!state.errors?.email} />
        {state.errors?.email && <p className="mt-1 text-xs text-red-700">{state.errors.email}</p>}
      </div>
      <div>
        <label htmlFor="enq-phone" className="sr-only">Phone or WhatsApp</label>
        <input id="enq-phone" name="phone" type="tel" placeholder="Phone / WhatsApp" className={input} />
      </div>
      <div>
        <label htmlFor="enq-msg" className="sr-only">Message</label>
        <textarea
          id="enq-msg"
          name="message"
          rows={4}
          defaultValue={`Hello, I'd like to know more about ${venueName}.`}
          className={input}
          aria-invalid={!!state.errors?.message}
        />
        {state.errors?.message && <p className="mt-1 text-xs text-red-700">{state.errors.message}</p>}
      </div>
      {state.message && !state.ok && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-sm bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
