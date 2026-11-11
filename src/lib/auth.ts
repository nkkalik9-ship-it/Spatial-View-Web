import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Call at the top of every admin page and server action.
 * Passes only if the signed-in user has a row in admin_users (RLS lets admins read that table).
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: row } = await supabase.from("admin_users").select("id").eq("auth_user_id", user.id).maybeSingle();
  if (!row) redirect("/admin/login?error=forbidden");

  return { supabase, user };
}

export async function isAdminSession(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: row } = await supabase.from("admin_users").select("id").eq("auth_user_id", user.id).maybeSingle();
  return !!row;
}
