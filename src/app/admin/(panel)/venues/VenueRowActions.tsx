"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteVenue, setStatus, toggleFeatured } from "@/lib/actions/venues";

export function VenueRowActions({ id, slug, status, featured }: { id: string; slug: string; status: string; featured: boolean }) {
  const [pending, start] = useTransition();
  const btn = "rounded-sm border border-line px-2.5 py-1 text-xs hover:bg-sand disabled:opacity-50";

  function run(fn: () => Promise<unknown>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      const res = (await fn()) as { ok?: boolean; message?: string } | undefined;
      if (res && res.ok === false && res.message) window.alert(res.message);
    });
  }

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      <Link href={`/admin/venues/${id}${status === "private" ? "#share" : ""}`} className={btn}>
        {status === "private" ? "Edit / share" : "Edit"}
      </Link>
      {status === "published" && <Link href={`/places/${slug}`} target="_blank" className={btn}>View</Link>}
      {status !== "published" && (
        <button className={btn} disabled={pending} onClick={() => run(() => setStatus(id, "published"))}>Publish</button>
      )}
      {status !== "private" && (
        <button className={btn} disabled={pending} onClick={() => run(() => setStatus(id, "private"))}>Make private</button>
      )}
      {(status === "published" || status === "private") && (
        <button className={btn} disabled={pending} onClick={() => run(() => setStatus(id, "draft"))}>{status === "published" ? "Unpublish" : "To draft"}</button>
      )}
      {status !== "private" && (
        <button className={btn} disabled={pending} onClick={() => run(() => toggleFeatured(id, !featured))}>{featured ? "Unfeature" : "Feature"}</button>
      )}
      {status !== "archived" && (
        <button className={btn} disabled={pending} onClick={() => run(() => setStatus(id, "archived"), "Archive this listing? It will be hidden from the public site and its share links will stop working.")}>Archive</button>
      )}
      <button
        className={`${btn} text-red-700`}
        disabled={pending}
        onClick={() => run(() => deleteVenue(id), "Permanently delete this listing and its photos? This cannot be undone. (Archive hides it without deleting.)")}
      >
        Delete
      </button>
    </div>
  );
}
