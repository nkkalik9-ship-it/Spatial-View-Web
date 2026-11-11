"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

type Table = "enquiries" | "service_requests";
const TABLES: Table[] = ["enquiries", "service_requests"];
const STATUSES = ["new", "contacted", "closed"] as const;

export async function setInboxStatus(table: Table, id: string, status: (typeof STATUSES)[number]) {
  if (!TABLES.includes(table) || !STATUSES.includes(status)) return;
  const { supabase } = await requireAdmin();
  await supabase.from(table).update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function deleteInboxItem(table: Table, id: string) {
  if (!TABLES.includes(table)) return;
  const { supabase } = await requireAdmin();
  await supabase.from(table).delete().eq("id", id);
  revalidatePath("/admin", "layout");
}
