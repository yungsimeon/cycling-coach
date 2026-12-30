import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../supabase/database.types";
import { refreshTokens, type WahooConfig } from "./oauth";

const SAFETY_MARGIN_MS = 5 * 60 * 1000;

export async function getValidAccessToken(
  supabase: SupabaseClient<Database>,
  userId: string,
  config: WahooConfig,
): Promise<string | null> {
  const { data, error } = await supabase
    .from("wahoo_connections")
    .select("access_token, refresh_token, expires_at")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error("Error fetching tokens.", { cause: error });
  }
  if (!data) return null;

  if (new Date(data.expires_at).getTime() - Date.now() >= SAFETY_MARGIN_MS)
    return data.access_token;
  const freshTokens = await refreshTokens(data.refresh_token, config);

  const { error: updateError } = await supabase
    .from("wahoo_connections")
    .update({
      access_token: freshTokens.accessToken,
      refresh_token: freshTokens.refreshToken,
      expires_at: freshTokens.expiresAt.toISOString(),
    })
    .eq("user_id", userId);
  if (updateError) {
    throw new Error("Error updating tokens.", { cause: updateError });
  }
  return freshTokens.accessToken;
}
