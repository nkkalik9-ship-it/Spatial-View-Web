import { createClient } from "@supabase/supabase-js";

/**
 * Cookie-less anon client for public pages. Because it never reads cookies, pages that use it
 * can be cached. RLS guarantees it only ever sees published listings.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
