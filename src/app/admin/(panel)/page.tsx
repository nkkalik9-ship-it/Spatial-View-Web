import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const body = (
    <div className="rounded-sm border border-line bg-paper p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="font-display mt-2 text-4xl text-forest">{value}</p>
    </div>
  );
  return href ? <Link href={href} className="block hover:shadow-sm">{body}</Link> : body;
}

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();

  const count = async (table: string, filter?: [string, string]) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    const { count: c } = await q;
    return c ?? 0;
  };

  const [total, published, privateCount, draft, archived, newEnq, newReq, { data: recentVenues }, { data: recentEnq }, { data: recentReq }] = await Promise.all([
    count("venues"),
    count("venues", ["publication_status", "published"]),
    count("venues", ["publication_status", "private"]),
    count("venues", ["publication_status", "draft"]),
    count("venues", ["publication_status", "archived"]),
    count("enquiries", ["status", "new"]),
    count("service_requests", ["status", "new"]),
    supabase.from("venues").select("id, name, publication_status, updated_at").order("updated_at", { ascending: false }).limit(5),
    supabase.from("enquiries").select("id, name, message, created_at").order("created_at", { ascending: false }).limit(5),
    supabase.from("service_requests").select("id, name, business_name, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const fmt = (d: string) => new Date(d).toLocaleDateString("en-ZM", { day: "numeric", month: "short" });

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Dashboard</h1>
        <Link href="/admin/venues/new" className="inline-flex items-center gap-2 rounded-sm bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">
          <Plus size={16} /> Add a listing
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat label="Total listings" value={total} href="/admin/venues" />
        <Stat label="Published" value={published} href="/admin/venues?status=published" />
        <Stat label="Private (link only)" value={privateCount} href="/admin/venues?status=private" />
        <Stat label="Drafts" value={draft} href="/admin/venues?status=draft" />
        <Stat label="Archived" value={archived} href="/admin/venues?status=archived" />
        <Stat label="New enquiries" value={newEnq} href="/admin/enquiries" />
        <Stat label="New quote requests" value={newReq} href="/admin/enquiries?tab=quotes" />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section>
          <h2 className="font-display text-xl">Recently edited</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {(recentVenues ?? []).map((v) => (
              <li key={v.id} className="flex justify-between gap-3 border-b border-line pb-2">
                <Link href={`/admin/venues/${v.id}`} className="truncate hover:text-forest">{v.name}</Link>
                <span className="shrink-0 text-muted">{v.publication_status} · {fmt(v.updated_at)}</span>
              </li>
            ))}
            {!recentVenues?.length && <li className="text-muted">No listings yet.</li>}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl">Latest enquiries</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {(recentEnq ?? []).map((e) => (
              <li key={e.id} className="border-b border-line pb-2">
                <p className="flex justify-between gap-3"><span className="font-medium">{e.name}</span><span className="text-muted">{fmt(e.created_at)}</span></p>
                <p className="truncate text-muted">{e.message}</p>
              </li>
            ))}
            {!recentEnq?.length && <li className="text-muted">None yet.</li>}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-xl">Latest quote requests</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {(recentReq ?? []).map((r) => (
              <li key={r.id} className="border-b border-line pb-2">
                <p className="flex justify-between gap-3"><span className="font-medium">{r.business_name}</span><span className="text-muted">{fmt(r.created_at)}</span></p>
                <p className="text-muted">{r.name}</p>
              </li>
            ))}
            {!recentReq?.length && <li className="text-muted">None yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
