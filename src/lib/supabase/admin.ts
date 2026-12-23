import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Supabase client with the service role key: it bypasses row-level security.
// Use it ONLY in server code (route handlers, server actions), and only for
// tables the browser must never touch, like wahoo_connections.
// For everything else, use createClient() from ./server, so RLS applies.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  // In the browser, the key is always undefined (no NEXT_PUBLIC_ prefix), so
  // using this client there fails loudly instead of silently.
  if (!url || !serviceRoleKey)
    throw new Error("Supabase admin client is not configured");

  return createClient<Database>(url, serviceRoleKey, {
    // Not a user session: don't store or refresh any login.
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
