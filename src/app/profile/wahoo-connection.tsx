import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { formatDate } from "@/lib/format/units";
import {
  buttonPrimary,
  card,
  errorText,
  label,
  link,
  successText,
} from "@/components/ui/styles";

// isError decides the colour: green for success, red for everything else.
const STATUS_MESSAGES: Record<string, { text: string; isError: boolean }> = {
  connected: { text: "Wahoo connected.", isError: false },
  cancelled: { text: "Wahoo connection was cancelled.", isError: true },
  taken: {
    text: "This Wahoo account is already connected to another user.",
    isError: true,
  },
  error: { text: "Couldn't connect Wahoo. Please try again.", isError: true },
};

export default async function WahooConnection({
  searchParams,
}: {
  searchParams: Promise<{ wahoo?: string }>;
}) {
  await connection();

  const { wahoo } = await searchParams;

  const status = wahoo ? STATUS_MESSAGES[wahoo] : undefined;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return <p className={`${card} ${errorText}`}>Please log in again.</p>;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("wahoo_connections")
    .select("created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return (
      <p className={`${card} ${errorText}`}>
        Couldn&apos;t load Wahoo connection.
      </p>
    );
  }

  return (
    <section className={card}>
      {/* Text on the left, button on the right; wraps on narrow screens. */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className={label}>Wahoo</p>
          {data !== null ? (
            <p className="mt-2 flex items-center gap-2 text-sm text-fg">
              <span className="size-2 rounded-full bg-accent" aria-hidden />
              Connected since {formatDate(data.created_at)}
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted">
              Import rides and send workouts to your ELEMNT.
            </p>
          )}
        </div>

        {/* Plain <a>, not <Link>: <Link> could prefetch the route handler. */}
        {data !== null ? (
          <a href="/api/wahoo/connect" className={`${link} text-sm`}>
            Reconnect
          </a>
        ) : (
          <a href="/api/wahoo/connect" className={buttonPrimary}>
            Connect Wahoo
          </a>
        )}
      </div>

      {status && (
        <p
          role={status.isError ? "alert" : "status"}
          className={`mt-3 ${status.isError ? errorText : successText}`}
        >
          {status.text}
        </p>
      )}
    </section>
  );
}
