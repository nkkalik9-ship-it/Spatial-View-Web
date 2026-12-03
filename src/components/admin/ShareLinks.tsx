"use client";

import { useActionState, useState, useTransition } from "react";
import { Copy, ExternalLink, EyeOff, MessageCircle, Trash2, Undo2 } from "lucide-react";
import { createShare, deleteShare, setShareRevoked } from "@/lib/actions/shares";
import type { AdminFormState } from "@/lib/actions/venues";

export type ShareRow = {
  id: string;
  token: string;
  label: string | null;
  hideContact: boolean;
  state: "active" | "expired" | "revoked";
  expiresText: string | null;
  createdText: string;
  viewCount: number;
  lastViewedText: string | null;
};

const input = "w-full rounded-sm border border-line bg-white px-3 py-2 text-sm focus:border-forest focus:outline-none";
const iconBtn = "inline-flex items-center gap-1.5 rounded-sm border border-line px-2.5 py-1.5 text-xs hover:bg-sand disabled:opacity-50";

const badge: Record<ShareRow["state"], string> = {
  active: "bg-forest text-white",
  expired: "bg-sand text-ink",
  revoked: "bg-ink/10 text-muted",
};

function ShareItem({ share, venueId, venueName, baseUrl }: { share: ShareRow; venueId: string; venueName: string; baseUrl: string }) {
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const url = `${baseUrl}/view/${share.token}`;
  const waText = `Hello, here is a private preview of ${venueName}: ${url}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard can be blocked on some browsers: fall back to a prompt the admin can copy from.
      window.prompt("Copy this link:", url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <li className="rounded-sm border border-line bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">
          {share.label || "Untitled link"}
          <span className={`ml-2 rounded-sm px-2 py-0.5 text-[11px] font-semibold capitalize ${badge[share.state]}`}>{share.state}</span>
          {share.hideContact && <span className="ml-2 inline-flex items-center gap-1 text-xs text-muted"><EyeOff size={12} /> contact hidden</span>}
        </p>
        <p className="text-xs text-muted">
          {share.viewCount} {share.viewCount === 1 ? "view" : "views"}
          {share.lastViewedText && ` · last ${share.lastViewedText}`}
        </p>
      </div>
      <p className="mt-2 break-all rounded-sm bg-ivory px-3 py-2 font-mono text-xs text-ink/80">{url}</p>
      <p className="mt-2 text-xs text-muted">
        Created {share.createdText}
        {share.expiresText ? ` · expires ${share.expiresText}` : " · no expiry"}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className={iconBtn}>
          <Copy size={13} /> {copied ? "Copied" : "Copy link"}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className={iconBtn}>
          <MessageCircle size={13} /> Send on WhatsApp
        </a>
        <a href={url} target="_blank" rel="noopener noreferrer" className={iconBtn}>
          <ExternalLink size={13} /> Open
        </a>
        {share.state === "revoked" ? (
          <button type="button" disabled={pending} onClick={() => start(() => setShareRevoked(share.id, venueId, false))} className={iconBtn}>
            <Undo2 size={13} /> Restore
          </button>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => window.confirm("Revoke this link? It will stop working straight away.") && start(() => setShareRevoked(share.id, venueId, true))}
            className={iconBtn}
          >
            Revoke
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => window.confirm("Delete this link permanently?") && start(() => deleteShare(share.id, venueId))}
          className={`${iconBtn} text-red-700`}
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>
    </li>
  );
}

export function ShareLinks({
  venueId,
  venueName,
  status,
  baseUrl,
  shares,
}: {
  venueId: string;
  venueName: string;
  status: string;
  baseUrl: string;
  shares: ShareRow[];
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(createShare.bind(null, venueId), {});
  const works = status === "private" || status === "published";

  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-display text-xl">Private share links</h3>
        <p className="mt-1 text-sm text-muted">
          Anyone with a link can view this listing, even when it is private. Give each person their own link so you can withdraw one without affecting the others.
        </p>
      </div>

      {!works && (
        <p role="status" className="rounded-sm bg-sand/60 p-3 text-sm">
          Links only work while the listing is <strong>private</strong> or <strong>published</strong>. Choose &ldquo;Make private&rdquo; above to switch them on.
        </p>
      )}

      {shares.length > 0 ? (
        <ul className="space-y-3">
          {shares.map((s) => (
            <ShareItem key={s.id} share={s} venueId={venueId} venueName={venueName} baseUrl={baseUrl} />
          ))}
        </ul>
      ) : (
        <p className="rounded-sm border border-dashed border-line p-5 text-center text-sm text-muted">No links yet.</p>
      )}

      <form action={action} className="grid gap-3 rounded-sm bg-ivory p-4 sm:grid-cols-2">
        <p className="text-sm font-semibold sm:col-span-2">Create a new link</p>
        <div>
          <label htmlFor="share-label" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">Who is it for? (only you see this)</label>
          <input id="share-label" name="label" placeholder="e.g. Mr Banda" maxLength={100} className={input} />
        </div>
        <div>
          <label htmlFor="share-expires" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted">Expires on (optional)</label>
          <input id="share-expires" name="expires" type="date" className={input} />
        </div>
        <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
          <input type="checkbox" name="hide_contact" className="h-4 w-4 accent-[#24402f]" />
          Hide contact details on this link (useful when showing a client their own draft)
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <button type="submit" disabled={pending} className="rounded-sm bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60">
            {pending ? "Creating…" : "Create link"}
          </button>
          {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-forest" : "text-red-700"}`}>{state.message}</p>}
        </div>
      </form>
    </div>
  );
}
