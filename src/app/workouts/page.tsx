import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { card, errorText, link, page, pageTitle } from "@/components/ui/styles";
import { toWorkout } from "@/lib/workouts/from-row";
import {
  WORKOUT_FOCUSES,
  type StoredWorkout,
  type WorkoutFocus,
} from "@/lib/workouts/types";
import WorkoutCard, { ZONE_BG } from "./workout-card";
import { FOCUS_LABELS } from "./focus-labels";
import { workoutDurationS } from "@/lib/workouts/duration";
import { formatDuration } from "@/lib/format/units";
import { POWER_ZONES } from "@/lib/metrics/zones";
import { localDay } from "@/lib/dates";

// One line per focus, shown on its collapsed card.
const FOCUS_DESCRIPTIONS: Record<WorkoutFocus, string> = {
  recovery: "Very easy spinning to recover between hard days.",
  endurance: "Steady aerobic riding: the base for everything else.",
  tempo: "Comfortably hard, long efforts below threshold.",
  sweet_spot: "Just under threshold: lots of training effect for the effort.",
  threshold: "Efforts around your FTP, to raise it.",
  vo2max: "Hard intervals of a few minutes, and race-like mixes.",
  anaerobic: "Short, very hard efforts above VO2max.",
  sprint: "Maximal sprints with full recovery.",
};

// Server component, same shape as the health page: the heading renders right
// away, only the list waits for the database inside <Suspense>.
export default function WorkoutsPage() {
  return (
    <main className={page}>
      <h1 className={pageTitle}>Workouts</h1>
      <p className="mt-1 mb-4 text-sm text-muted">
        The workout library, grouped by what each session trains. Open a
        category to see its workouts, and a workout to see its steps.
      </p>
      <ZoneLegend />
      <Suspense
        fallback={
          <div className={`${card} text-sm text-muted`}>Loading...</div>
        }
      >
        <WorkoutList />
      </Suspense>
    </main>
  );
}

async function WorkoutList() {
  await connection();
  const supabase = await createClient();
  // Both queries at once; RLS limits profiles to the signed-in user's own row.
  const [{ data, error }, { data: profile, error: profileError }] =
    await Promise.all([
      supabase.from("workouts").select("*").order("name"),
      supabase.from("profiles").select("ftp").single(),
    ]);
  // Without an FTP the page still works, it just shows % instead of watts.
  if (profileError) console.error(profileError);
  const ftp = profile?.ftp ?? null;
  // Today's date from the server, so the date field's default and minimum
  // match what the action accepts.
  const today = localDay(new Date(), null);

  if (error) {
    console.error(error);
    return (
      <div className={`${card} ${errorText}`}>
        Couldn&apos;t load workouts. Please try again.
      </div>
    );
  }

  const workouts: StoredWorkout[] = [];
  for (const row of data) {
    const workout = toWorkout(row);
    // One broken row shouldn't hide the rest of the library.
    if (workout === null) {
      console.error(`Skipping invalid workout ${row.id} (${row.name})`);
      continue;
    }
    workouts.push(workout);
  }

  if (workouts.length === 0) {
    return <div className={`${card} text-sm text-muted`}>No workouts yet.</div>;
  }

  // Groups in the fixed order of WORKOUT_FOCUSES (easy to hard); empty ones
  // are left out.
  const groups = WORKOUT_FOCUSES.map((focus) => ({
    focus,
    // Shortest first: you usually pick by how much time you have. The query
    // already sorts by name, and toSorted keeps that order for equal lengths.
    workouts: workouts
      .filter((workout) => workout.focus === focus)
      .toSorted((a, b) => workoutDurationS(a) - workoutDurationS(b)),
  })).filter((group) => group.workouts.length > 0);

  return (
    <div className="flex flex-col gap-3">
      {ftp === null && (
        <p className={`${card} text-sm text-muted`}>
          Set your FTP in your{" "}
          <Link href="/profile" className={link}>
            profile
          </Link>{" "}
          to see the target watts for every step.
        </p>
      )}
      {groups.map((group) => {
        const durations = group.workouts.map(workoutDurationS);
        const shortest = Math.min(...durations);
        const longest = Math.max(...durations);
        return (
          // One collapsed card per focus; opening it shows its workouts, which
          // open on their own again. Named group ("group/focus") so its
          // open state doesn't rotate the chevrons of the workouts inside.
          <details
            key={group.focus}
            className="group/focus overflow-hidden rounded-card border border-line bg-surface"
          >
            <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 hover:bg-surface-hover [&::-webkit-details-marker]:hidden">
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold">
                  {FOCUS_LABELS[group.focus]}
                </h2>
                <p className="mt-0.5 text-sm text-muted">
                  {FOCUS_DESCRIPTIONS[group.focus]}
                </p>
              </div>
              <div className="shrink-0 text-right text-xs tabular-nums text-muted">
                <p className="text-fg">
                  {group.workouts.length}{" "}
                  {group.workouts.length === 1 ? "workout" : "workouts"}
                </p>
                <p className="mt-0.5">
                  {shortest === longest
                    ? formatDuration(shortest)
                    : `${formatDuration(shortest)} – ${formatDuration(longest)}`}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="text-xs text-muted transition-transform group-open/focus:rotate-90"
              >
                ›
              </span>
            </summary>
            <div className="border-t border-line-subtle">
              {group.workouts.map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  ftp={ftp}
                  today={today}
                />
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}

// Explains the profile colors once for the whole page.
function ZoneLegend() {
  return (
    <ul className="mb-6 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
      {POWER_ZONES.map((zone) => (
        <li key={zone.zone} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-sm ${ZONE_BG[zone.zone - 1]}`}
          />
          Z{zone.zone} {zone.name}
        </li>
      ))}
    </ul>
  );
}
