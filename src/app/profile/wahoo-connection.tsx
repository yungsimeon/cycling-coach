import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { formatDate } from "@/lib/format/units";

export default async function WahooConnection({
  searchParams,
}: {
  searchParams: Promise<{ wahoo?: string }>;
}) {
  await connection();

  const { wahoo } = await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <p>Please log in again.</p>;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("wahoo_connections")
    .select("created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return <p>Couldn't load Wahoo connection.</p>;
  }

  return data !== null ? (
    <div>
      <p>Connected since: {formatDate(data.created_at)}</p>
      <a href="/api/wahoo/connect">Reconnect</a>
    </div>
  ) : (
    <div>
      <p>Not connected</p>
      <a href="/api/wahoo/connect">Connect Wahoo</a>
    </div>
  );
}
