import { createClient } from "@/lib/supabase/server";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import {
  card,
  errorText,
  label,
  link,
  page,
  pageTitle,
} from "@/components/ui/styles";
import { toWorkout } from "@/lib/workouts/from-row";
import {
  WORKOUT_FOCUSES,
  type StoredWorkout,
  type WorkoutFocus,
} from "@/lib/workouts/types";
import WorkoutCard, { ZONE_BG } from "./workout-card";
import { POWER_ZONES } from "@/lib/metrics/zones";

const FOCUS_LABELS: Record<WorkoutFocus, string> = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweet_spot: "Sweet spot",
  threshold: "Threshold",
  vo2max: "VO2max",
  anaerobic: "Anaerobic",
  sprint: "Sprint",
};

// Server component, same shape as the health page: the heading renders right
// away, only the list waits for the database inside <Suspense>.
export default function WorkoutsPage() {
  return (
    <main className={page}>
      <h1 className={pageTitle}>Workouts</h1>
      <p className="mt-1 mb-4 text-sm text-muted">
        The workout library, grouped by what each session trains. Open one to
        see its steps.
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
    workouts: workouts.filter((workout) => workout.focus === focus),
  })).filter((group) => group.workouts.length > 0);

  return (
    <div className="flex flex-col gap-6">
      {ftp === null && (
        <p className={`${card} text-sm text-muted`}>
          Set your FTP in your{" "}
          <Link href="/profile" className={link}>
            profile
          </Link>{" "}
          to see the target watts for every step.
        </p>
      )}
      {groups.map((group) => (
        <section key={group.focus}>
          <h2 className={`${label} mb-2`}>
            {FOCUS_LABELS[group.focus]} · {group.workouts.length}
          </h2>
          <div className="overflow-hidden rounded-card border border-line bg-surface">
            {group.workouts.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} ftp={ftp} />
            ))}
          </div>
        </section>
      ))}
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
