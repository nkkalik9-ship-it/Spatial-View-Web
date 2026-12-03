"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import type { AdminFormState } from "@/lib/actions/venues";

const uuid = z.string().uuid();
const schema = z.object({
  label: z.string().trim().max(100).optional(),
  expires: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

const text = (fd: FormData, k: string) => (fd.get(k) ?? "").toString().trim() || undefined;

/** Create a new private share link for a listing (optionally labelled, expiring, contact-hidden). */
export async function createShare(venueId: string, _prev: AdminFormState, fd: FormData): Promise<AdminFormState> {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(venueId).success) return { ok: false, message: "Invalid listing." };

  const parsed = schema.safeParse({ label: text(fd, "label"), expires: text(fd, "expires") });
  if (!parsed.success) return { ok: false, message: "Check the label and the expiry date." };

  let expires_at: string | null = null;
  if (parsed.data.expires) {
    // Zambia is UTC+2 all year, so the link stays valid until the end of that day, local time.
    const end = new Date(`${parsed.data.expires}T23:59:59+02:00`);
    if (Number.isNaN(end.getTime())) return { ok: false, message: "That expiry date is not valid." };
    if (end.getTime() <= Date.now()) return { ok: false, message: "The expiry date must be in the future." };
    expires_at = end.toISOString();
  }

  const { error } = await supabase.from("private_shares").insert({
    venue_id: venueId,
    label: parsed.data.label ?? null,
    hide_contact: fd.get("hide_contact") === "on",
    expires_at,
  });
  if (error) return { ok: false, message: `Could not create the link: ${error.message}` };

  revalidatePath(`/admin/venues/${venueId}`);
  return { ok: true, message: "Link created. Copy it below." };
}

/** Revoke (stops working immediately) or restore a link. */
export async function setShareRevoked(shareId: string, venueId: string, revoked: boolean) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(shareId).success) return;
  await supabase.from("private_shares").update({ revoked_at: revoked ? new Date().toISOString() : null }).eq("id", shareId).eq("venue_id", venueId);
  revalidatePath(`/admin/venues/${venueId}`);
}

export async function deleteShare(shareId: string, venueId: string) {
  const { supabase } = await requireAdmin();
  if (!uuid.safeParse(shareId).success) return;
  await supabase.from("private_shares").delete().eq("id", shareId).eq("venue_id", venueId);
  revalidatePath(`/admin/venues/${venueId}`);
}
