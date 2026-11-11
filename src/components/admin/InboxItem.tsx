"use client";

import { useTransition } from "react";
import { deleteInboxItem, setInboxStatus } from "@/lib/actions/inbox";

type Table = "enquiries" | "service_requests";

export type InboxRow = {
  id: string;
  table: Table;
  title: string;
  subtitle: string;
  date: string;
  status: "new" | "contacted" | "closed";
  fields: { label: string; value: string | null }[];
  message: string | null;
};

const statusStyle: Record<string, string> = {
  new: "bg-bronze text-white",
  contacted: "bg-sand text-ink",
  closed: "bg-ink/10 text-muted",
};

export function InboxItem({ row }: { row: InboxRow }) {
  const [pending, start] = useTransition();
  const btn = "rounded-sm border border-line px-2.5 py-1 text-xs hover:bg-sand disabled:opacity-50";
  return (
    <details className="group rounded-sm border border-line bg-paper">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3">
        <span>
          <span className="font-medium">{row.title}</span>
          <span className="ml-2 text-sm text-muted">{row.subtitle}</span>
        </span>
        <span className="flex items-center gap-3 text-xs text-muted">
          {row.date}
          <span className={`rounded-sm px-2 py-1 capitalize ${statusStyle[row.status]}`}>{row.status}</span>
        </span>
      </summary>
      <div className="space-y-4 border-t border-line px-4 py-4 text-sm">
        <dl className="grid gap-3 sm:grid-cols-2">
          {row.fields.filter((f) => f.value).map((f) => (
            <div key={f.label}>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{f.label}</dt>
              <dd className="mt-0.5 break-words">{f.value}</dd>
            </div>
          ))}
        </dl>
        {row.message && <p className="whitespace-pre-line rounded-sm bg-ivory p-3">{row.message}</p>}
        <div className="flex flex-wrap gap-2">
          {(["new", "contacted", "closed"] as const).map((s) => (
            <button key={s} disabled={pending || row.status === s} onClick={() => start(() => setInboxStatus(row.table, row.id, s))} className={`${btn} capitalize`}>
              Mark {s}
            </button>
          ))}
          <button
            disabled={pending}
            onClick={() => window.confirm("Delete this message permanently?") && start(() => deleteInboxItem(row.table, row.id))}
            className={`${btn} text-red-700`}
          >
            Delete
          </button>
        </div>
      </div>
    </details>
  );
}
