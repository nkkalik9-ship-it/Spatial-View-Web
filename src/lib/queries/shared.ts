import { createPublicClient } from "@/lib/supabase/public";
import type { SharedVenue } from "@/lib/types";

export const TOKEN_RE = /^[a-f0-9]{32}$/;

/**
 * Looks up a private listing by its share token. Returns null for wrong, revoked or expired links
 * (the database function does not say which). `countView` should be false for link-preview bots.
 */
export async function getSharedVenue(token: string, countView: boolean): Promise<SharedVenue | null> {
  if (!TOKEN_RE.test(token)) return null;
  const { data, error } = await createPublicClient().rpc("get_shared_venue", { p_token: token, p_count: countView });
  if (error) throw error;
  return (data as SharedVenue | null) ?? null;
}
