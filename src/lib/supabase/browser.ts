import { createBrowserClient } from "@supabase/ssr";

/** Browser client used only for direct photo uploads. Storage RLS still requires an admin session. */
export function createBrowserSupabase() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
