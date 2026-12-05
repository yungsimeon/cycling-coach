import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { card, errorText, label, page, pageTitle } from "@/components/ui/styles";
import { formatDay } from "@/lib/format/units";
import { healthEventLabel } from "@/lib/health/event-types";
import HealthForm from "./health-form";
import DeleteHealthEventButton from "./delete-button";
import EndEventForm from "./end-event-form";
import { localDay } from "@/lib/dates";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Server component: the page itself has no state. Only the form (a client
// component) runs in the browser; the list loads its data on the server.
export default function HealthPage() {
  return (
    <main className={page}>
      <h1 className={pageTitle}>Health log</h1>
      <p className="mt-1 mb-6 text-sm text-muted">
        Times you were sick, injured or travelling. They explain dips in your
        fitness, and later help your training plan adapt.
      </p>
      <div className="flex flex-col gap-6">
        <HealthForm />
        <section>
          <h2 className={`${label} mb-2`}>Your entries</h2>
          {/* Only the list waits for the database, so only it gets a loading placeholder. */}
          <Suspense
            fallback={
              <div className={`${card} text-sm text-muted`}>Loading...</div>
            }
          >
            <HealthEventList />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

async function HealthEventList() {
  await connection();
  const supabase = await createClient();
  const { data: events, error } = await supabase
    .from("health_events")
    .select("id, type, start_date, end_date, note")
    .order("start_date", { ascending: false });

  if (error) {
    console.error(error);
    return (
      <div className={`${card} ${errorText}`}>Couldn&apos;t load entries.</div>
    );
  }
  if (events.length === 0) {
    return (
      <div className={`${card} text-sm text-muted`}>
        No entries yet. Add one above when you&apos;re sick, injured or away.
      </div>
    );
  }

  // Same "today" as the dashboard and the end action use.
  const today = localDay(new Date(), null);

  return (
    <ul className={`${card} py-2`}>
      {events.map((event) => (
        <li
          key={event.id}
          className="flex items-start justify-between gap-4 border-b border-line-subtle py-3 last:border-b-0"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {healthEventLabel(event.type)}
              {event.note && (
                <span className="font-normal text-muted"> · {event.note}</span>
              )}
            </p>
            <p className="mt-0.5 text-xs tabular-nums text-muted">
              {event.end_date === null
                ? `Since ${formatDay(event.start_date)}`
                : event.end_date === event.start_date
                  ? formatDay(event.start_date)
                  : `${formatDay(event.start_date, "short")} – ${formatDay(event.end_date)}`}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className="text-xs tabular-nums text-muted">
              {event.end_date === null ? (
                <span className="rounded-full border border-line-strong px-2 py-0.5 text-fg">
                  Ongoing
                </span>
              ) : (
                formatDuration(event.start_date, event.end_date)
              )}
            </span>
            {event.end_date === null && (
              <EndEventForm id={event.id} today={today} />
            )}
            <DeleteHealthEventButton id={event.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}

// Both dates count, so 8.10.–14.10. is 7 days.
function formatDuration(start: string, end: string): string {
  const days =
    Math.round(
      (new Date(end).getTime() - new Date(start).getTime()) / MS_PER_DAY,
    ) + 1;
  return days === 1 ? "1 day" : `${days} days`;
}
