import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { VenueRowActions } from "./VenueRowActions";

export const metadata: Metadata = { title: "Listings" };
export const dynamic = "force-dynamic";

const statuses = ["all", "published", "private", "draft", "archived"] as const;

export default async function VenuesPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const status = statuses.includes(sp.status as (typeof statuses)[number]) ? sp.status! : "all";
  const q = (sp.q ?? "").replace(/[%_,()\\]/g, " ").trim().slice(0, 80);

  let query = supabase
    .from("venues")
    .select("id, name, slug, publication_status, featured, tour_available, is_demo, updated_at, category:categories(name), location:locations(name)")
    .order("updated_at", { ascending: false })
    .limit(200);
  if (status !== "all") query = query.eq("publication_status", status);
  if (q) query = query.ilike("name", `%${q}%`);
  const { data: venues } = await query;

  const badge: Record<string, string> = {
    published: "bg-forest text-white",
    private: "bg-bronze text-white",
    draft: "bg-sand text-ink",
    archived: "bg-ink/10 text-muted",
  };

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl">Listings</h1>
        <Link href="/admin/venues/new" className="inline-flex items-center gap-2 rounded-sm bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-dark">
          <Plus size={16} /> Add a listing
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {statuses.map((s) => (
          <Link key={s} href={s === "all" ? "/admin/venues" : `/admin/venues?status=${s}`} className={`rounded-sm border px-3 py-1.5 text-sm capitalize ${status === s ? "border-forest bg-forest text-white" : "border-line bg-paper hover:bg-sand"}`}>
            {s}
          </Link>
        ))}
        <form className="ml-auto" action="/admin/venues">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search by name" aria-label="Search listings" className="rounded-sm border border-line bg-paper px-3 py-1.5 text-sm" />
        </form>
      </div>

      <div className="mt-6 overflow-x-auto rounded-sm border border-line bg-paper">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Town</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(venues ?? []).map((v) => {
              const category = v.category as unknown as { name: string } | null;
              const location = v.location as unknown as { name: string } | null;
              return (
                <tr key={v.id} className="border-b border-line/70 last:border-0">
                  <td className="px-4 py-3">
                    <Link href={`/admin/venues/${v.id}`} className="font-medium hover:text-forest">{v.name}</Link>
                    <div className="mt-0.5 flex gap-2 text-xs text-muted">
                      {v.featured && <span>★ Featured</span>}
                      {v.tour_available && <span>Tour</span>}
                      {v.is_demo && <span>Demo</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">{category?.name}</td>
                  <td className="px-4 py-3">{location?.name ?? "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-sm px-2 py-1 text-xs capitalize ${badge[v.publication_status]}`}>{v.publication_status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <VenueRowActions id={v.id} slug={v.slug} status={v.publication_status} featured={v.featured} />
                  </td>
                </tr>
              );
            })}
            {!venues?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted">No listings found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
