"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, Circle } from "lucide-react";
import { deleteVenue, setStatus } from "@/lib/actions/venues";

export type Check = { label: string; ok: boolean; need: "both" | "public" | "private" | "optional" };

const needNote: Record<Check["need"], string> = {
  both: "",
  public: " (needed to publish publicly)",
  private: " (needed for private)",
  optional: " (optional)",
};

const statusStyle: Record<string, string> = {
  published: "bg-forest text-white",
  private: "bg-bronze text-white",
  draft: "bg-sand text-ink",
  archived: "bg-ink/10 text-muted",
};

export function PublishPanel({ venueId, slug, status, checks }: { venueId: string; slug: string; status: string; checks: Check[] }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const readyFor = (kind: "public" | "private") => checks.filter((c) => c.need === "both" || c.need === kind).every((c) => c.ok);
  const readyPublic = readyFor("public");
  const readyPrivate = readyFor("private");

  function change(next: "draft" | "published" | "archived" | "private", confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      const res = await setStatus(venueId, next);
      setMsg({ ok: !!res.ok, text: res.message ?? "" });
    });
  }

  const btn = "rounded-sm px-5 py-2.5 text-sm font-semibold disabled:opacity-50";
  const outline = "rounded-sm border border-line px-5 py-2.5 text-sm hover:bg-sand disabled:opacity-50";

  return (
    <div className="space-y-6">
      <p className="text-sm">
        Current status: <span className={`rounded-sm px-2 py-1 text-xs font-semibold capitalize ${statusStyle[status] ?? "bg-sand"}`}>{status}</span>
      </p>

      <ul className="space-y-2 text-sm">
        {checks.map((c) => (
          <li key={c.label} className="flex items-center gap-2.5">
            {c.ok ? <Check size={16} className="text-forest" /> : <Circle size={16} className="text-muted" />}
            <span className={c.ok ? "" : "text-muted"}>
              {c.label}
              {needNote[c.need]}
            </span>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-sm border border-line bg-white p-4">
          <h3 className="text-sm font-semibold">Public</h3>
          <p className="mt-1 text-xs text-muted">Appears in the directory, search, categories, towns and Google.</p>
          <button
            disabled={pending || status === "published" || !readyPublic}
            onClick={() => change("published")}
            className={`${btn} mt-3 bg-forest text-white hover:bg-forest-dark`}
          >
            {status === "published" ? "Published" : "Publish publicly"}
          </button>
        </div>
        <div className="rounded-sm border border-line bg-white p-4">
          <h3 className="text-sm font-semibold">Private (link only)</h3>
          <p className="mt-1 text-xs text-muted">Hidden from everyone except people you send a share link to. Create links in the next section.</p>
          <button
            disabled={pending || status === "private" || !readyPrivate}
            onClick={() => change("private")}
            className={`${btn} mt-3 bg-bronze text-white hover:opacity-90`}
          >
            {status === "private" ? "Private" : "Make private"}
          </button>
        </div>
      </div>
      {!readyPublic && status !== "published" && <p className="text-xs text-muted">Complete the items marked &ldquo;needed&rdquo; above to enable the buttons.</p>}

      <div className="flex flex-wrap gap-3">
        <Link href={`/admin/venues/${venueId}/preview`} target="_blank" className={`${outline} border-forest text-forest hover:bg-forest hover:text-white`}>
          Preview listing ↗
        </Link>
        {status === "published" && (
          <Link href={`/places/${slug}`} target="_blank" className={outline}>
            View live page ↗
          </Link>
        )}
        {(status === "published" || status === "private") && (
          <button disabled={pending} onClick={() => change("draft")} className={outline}>
            Move to draft
          </button>
        )}
        {status !== "archived" && (
          <button disabled={pending} onClick={() => change("archived", "Archive this listing? It will be hidden from the public site and its share links will stop working.")} className={outline}>
            Archive
          </button>
        )}
      </div>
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
