"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Circle } from "lucide-react";
import { deleteVenue, setStatus } from "@/lib/actions/venues";

export function PublishPanel({
  venueId,
  slug,
  status,
  checks,
}: {
  venueId: string;
  slug: string;
  status: string;
  checks: { label: string; ok: boolean; required: boolean }[];
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const ready = checks.filter((c) => c.required).every((c) => c.ok);

  function change(next: "draft" | "published" | "archived", confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      const res = await setStatus(venueId, next);
      setMsg({ ok: !!res.ok, text: res.message ?? "" });
    });
  }

  return (
    <div className="space-y-5">
      <p className="text-sm">
        Current status: <span className="rounded-sm bg-sand px-2 py-1 text-xs font-semibold capitalize">{status}</span>
      </p>
      <ul className="space-y-2 text-sm">
        {checks.map((c) => (
          <li key={c.label} className="flex items-center gap-2.5">
            {c.ok ? <Check size={16} className="text-forest" /> : <Circle size={16} className="text-muted" />}
            <span className={c.ok ? "" : "text-muted"}>{c.label}{!c.required && " (optional)"}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <Link href={`/admin/venues/${venueId}/preview`} target="_blank" className="rounded-sm border border-forest px-5 py-2.5 text-sm font-semibold text-forest hover:bg-forest hover:text-white">
          Preview listing ↗
        </Link>
        {status !== "published" ? (
          <button disabled={pending || !ready} onClick={() => change("published")} className="rounded-sm bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-50">
            Publish
          </button>
        ) : (
          <>
            <Link href={`/places/${slug}`} target="_blank" className="rounded-sm border border-line px-5 py-2.5 text-sm hover:bg-sand">View live page ↗</Link>
            <button disabled={pending} onClick={() => change("draft")} className="rounded-sm border border-line px-5 py-2.5 text-sm hover:bg-sand">Unpublish</button>
          </>
        )}
        {status !== "archived" && (
          <button disabled={pending} onClick={() => change("archived", "Archive this listing? It will be hidden from the public site.")} className="rounded-sm border border-line px-5 py-2.5 text-sm hover:bg-sand">Archive</button>
        )}
      </div>
      {!ready && status !== "published" && <p className="text-xs text-muted">Complete the required items above to enable publishing.</p>}
      {msg && <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-forest" : "text-red-700"}`}>{msg.text}</p>}

      <div className="border-t border-line pt-5">
        <button
          disabled={pending}
          onClick={() => window.confirm("Permanently delete this listing and its photos? This cannot be undone. Archive hides it without deleting.") && start(() => deleteVenue(venueId))}
          className="text-sm text-red-700 hover:underline"
        >
          Delete this listing permanently
        </button>
      </div>
    </div>
  );
}
