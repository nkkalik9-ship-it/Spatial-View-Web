import type { Metadata } from "next";
import Link from "next/link";
import { InboxItem, type InboxRow } from "@/components/admin/InboxItem";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Enquiries" };
export const dynamic = "force-dynamic";

const fmt = (d: string) => new Date(d).toLocaleString("en-ZM", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { supabase } = await requireAdmin();
  const { tab } = await searchParams;
  const quotes = tab === "quotes";

  let rows: InboxRow[] = [];
  let newEnq = 0;
  let newReq = 0;

  const [{ count: ce }, { count: cr }] = await Promise.all([
    supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("service_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  newEnq = ce ?? 0;
  newReq = cr ?? 0;

  if (quotes) {
    const { data } = await supabase.from("service_requests").select("*").order("created_at", { ascending: false }).limit(200);
    rows = (data ?? []).map((r) => ({
      id: r.id,
      table: "service_requests",
      title: r.business_name,
      subtitle: r.name,
      date: fmt(r.created_at),
      status: r.status,
      fields: [
        { label: "Email", value: r.email },
        { label: "Phone / WhatsApp", value: r.phone },
        { label: "Category", value: r.category },
        { label: "Location", value: r.location },
        { label: "Service", value: String(r.service_type).replace("_", " ") },
      ],
      message: r.message,
    }));
  } else {
    const { data } = await supabase.from("enquiries").select("*, venue:venues(name)").order("created_at", { ascending: false }).limit(200);
    rows = (data ?? []).map((r) => ({
      id: r.id,
      table: "enquiries",
      title: r.name,
      subtitle: (r.venue as unknown as { name: string } | null)?.name ?? "General enquiry",
      date: fmt(r.created_at),
      status: r.status,
      fields: [
        { label: "Email", value: r.email },
        { label: "Phone", value: r.phone },
      ],
      message: r.message,
    }));
  }

  const tabCls = (active: boolean) => `rounded-sm border px-4 py-2 text-sm ${active ? "border-forest bg-forest text-white" : "border-line bg-paper hover:bg-sand"}`;

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl">Enquiries</h1>
      <div className="mt-6 flex gap-3">
        <Link href="/admin/enquiries" className={tabCls(!quotes)}>Venue enquiries{newEnq ? ` (${newEnq} new)` : ""}</Link>
        <Link href="/admin/enquiries?tab=quotes" className={tabCls(quotes)}>Quote requests{newReq ? ` (${newReq} new)` : ""}</Link>
      </div>
      <div className="mt-6 space-y-3">
        {rows.map((r) => (
          <InboxItem key={r.id} row={r} />
        ))}
        {rows.length === 0 && <p className="rounded-sm border border-dashed border-line p-8 text-center text-sm text-muted">Nothing here yet.</p>}
      </div>
    </div>
  );
}
