"use client";

import { useActionState, useState, useTransition } from "react";
import { CATEGORY_FIELDS } from "@/config/category-fields";
import { deleteTaxonomy, saveTaxonomy, type TaxonomyKind } from "@/lib/actions/taxonomy";
import type { AdminFormState } from "@/lib/actions/venues";

export type TaxItem = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  detail_schema?: string | null;
  parent_id?: string | null;
  province?: string | null;
};

const input = "w-full rounded-sm border border-line bg-white px-3 py-2 text-sm focus:border-forest focus:outline-none";

function ItemForm({ kind, item, parents, onDone }: { kind: TaxonomyKind; item: TaxItem | null; parents: TaxItem[]; onDone?: () => void }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(async (prev, fd) => {
    const res = await saveTaxonomy(kind, prev, fd);
    if (res.ok && onDone) onDone();
    return res;
  }, {});

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {item && <input type="hidden" name="id" value={item.id} />}
      <input name="name" defaultValue={item?.name} placeholder="Name" aria-label="Name" className={input} />
      <input name="slug" defaultValue={item?.slug} placeholder="web-address (optional)" aria-label="Web address" className={input} />
      {kind === "locations" && <input name="province" defaultValue={item?.province ?? ""} placeholder="Province" aria-label="Province" className={input} />}
      {kind === "categories" && (
        <>
          <input name="description" defaultValue={item?.description ?? ""} placeholder="Short description" aria-label="Description" className={`${input} sm:col-span-2`} />
          <select name="detail_schema" defaultValue={item?.detail_schema ?? ""} aria-label="Extra fields" className={input}>
            <option value="">No extra fields</option>
            {Object.keys(CATEGORY_FIELDS).map((k) => (
              <option key={k} value={k}>Fields: {k.replace("_", " ")}</option>
            ))}
          </select>
          <select name="parent_id" defaultValue={item?.parent_id ?? ""} aria-label="Parent category" className={input}>
            <option value="">Top-level category</option>
            {parents.filter((p) => p.id !== item?.id).map((p) => (
              <option key={p.id} value={p.id}>Inside: {p.name}</option>
            ))}
          </select>
        </>
      )}
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-sm bg-forest px-5 py-2 text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60">
          {pending ? "Saving…" : item ? "Save" : "Add"}
        </button>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-forest" : "text-red-700"}`}>{state.message}</p>}
      </div>
    </form>
  );
}

function Row({ kind, item, parents }: { kind: TaxonomyKind; item: TaxItem; parents: TaxItem[] }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");

  return (
    <li className="border-b border-line py-3 last:border-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{item.name}</p>
          <p className="text-xs text-muted">/{item.slug}{item.province ? ` · ${item.province}` : ""}{item.detail_schema ? ` · fields: ${item.detail_schema}` : ""}</p>
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => setEditing((e) => !e)} className="rounded-sm border border-line px-2.5 py-1 text-xs hover:bg-sand">{editing ? "Close" : "Edit"}</button>
          <button
            disabled={pending}
            onClick={() =>
              window.confirm(`Delete "${item.name}"?`) &&
              start(async () => {
                const res = await deleteTaxonomy(kind, item.id);
                setErr(res.ok ? "" : res.message ?? "Could not delete.");
              })
            }
            className="rounded-sm border border-line px-2.5 py-1 text-xs text-red-700 hover:bg-sand"
          >
            Delete
          </button>
        </div>
      </div>
      {err && <p role="alert" className="mt-2 text-xs text-red-700">{err}</p>}
      {editing && (
        <div className="mt-3 rounded-sm bg-ivory p-4">
          <ItemForm kind={kind} item={item} parents={parents} onDone={() => setEditing(false)} />
        </div>
      )}
    </li>
  );
}

export function TaxonomyEditor({ kind, title, items, parents = [] }: { kind: TaxonomyKind; title: string; items: TaxItem[]; parents?: TaxItem[] }) {
  return (
    <section className="rounded-sm border border-line bg-paper p-6">
      <h2 className="font-display text-2xl">{title}</h2>
      <ul className="mt-4">
        {items.map((i) => (
          <Row key={i.id} kind={kind} item={i} parents={parents} />
        ))}
        {items.length === 0 && <li className="py-3 text-sm text-muted">None yet.</li>}
      </ul>
      <div className="mt-5 border-t border-line pt-5">
        <h3 className="mb-3 text-sm font-semibold">Add new</h3>
        <ItemForm kind={kind} item={null} parents={parents} />
      </div>
    </section>
  );
}
