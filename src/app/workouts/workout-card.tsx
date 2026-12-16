import { workoutDurationS } from "@/lib/workouts/duration";
import { workoutTss } from "@/lib/workouts/tss";
import {
  formatDuration,
  formatStepDuration,
  formatTss,
} from "@/lib/format/units";
import { POWER_ZONES, zoneFor } from "@/lib/metrics/zones";
import { targetWatts } from "@/lib/workouts/power";
import { buttonSecondary, label } from "@/components/ui/styles";
import PlanWorkoutForm from "./plan-workout-form";
import type {
  StoredWorkout,
  WorkoutItem,
  WorkoutStep,
} from "@/lib/workouts/types";

// Warm-up, cool-down and recovery keep their role; work steps are named by
// their power zone ("Endurance", "Threshold"), so a steady 65 % block doesn't
// read as "Interval".
function stepName(step: WorkoutStep): string {
  if (step.kind === "warmup") return "Warm-up";
  if (step.kind === "cooldown") return "Cool-down";
  if (step.kind === "recovery") return "Easy";
  return zoneName(step);
}

// Watts when the user has an FTP, otherwise % of FTP.
function intensity(step: WorkoutStep, ftp: number | null): string {
  return ftp === null
    ? `${step.pctFtp} %`
    : `${targetWatts(ftp, step.pctFtp)} W`;
}

// "0:15", "3:12": when an entry starts, counted from the start of the workout.
function clock(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}:${minutes.toString().padStart(2, "0")}`;
}

type TimedItem = { item: WorkoutItem; startS: number };

// Splits a workout into the three containers. A leading warm-up step and a
// trailing cool-down step get their own; everything else is the main set.
function phases(workout: StoredWorkout) {
  const items = workout.steps;
  const timed: TimedItem[] = items.map((item, i) => ({
    item,
    // Start = duration of everything before it, using the same function as
    // the workout total.
    startS: workoutDurationS({ ...workout, steps: items.slice(0, i) }),
  }));
  const first = items[0];
  const last = items[items.length - 1];
  const warmup = first?.type === "step" && first.kind === "warmup" ? 1 : 0;
  const cooldown =
    items.length > 1 && last?.type === "step" && last.kind === "cooldown"
      ? 1
      : 0;
  return [
    { title: "Warm-up", items: timed.slice(0, warmup) },
    { title: "Main set", items: timed.slice(warmup, timed.length - cooldown) },
    { title: "Cool-down", items: timed.slice(timed.length - cooldown) },
  ].filter((phase) => phase.items.length > 0);
}

// One workout in the list. The summary row (name, profile, duration, TSS) is
// always visible; the steps open on click. <details> needs no JavaScript, so
// this stays a server component. ftp is null when the user hasn't set one;
// then % of FTP is shown instead of watts.
export default function WorkoutCard({
  workout,
  ftp,
  today,
}: {
  workout: StoredWorkout;
  ftp: number | null;
  today: string;
}) {
  return (
    <details className="group border-b border-line-subtle last:border-b-0">
      <summary className="flex cursor-pointer list-none flex-col gap-3 px-5 py-4 hover:bg-surface-hover [&::-webkit-details-marker]:hidden">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{workout.name}</p>
            <p className="mt-0.5 text-xs tabular-nums text-muted">
              {formatDuration(workoutDurationS(workout))} ·{" "}
              {formatTss(workoutTss(workout))} TSS
            </p>
          </div>
          <span
            aria-hidden="true"
            className="text-xs text-muted transition-transform group-open:rotate-90"
          >
            ›
          </span>
        </div>
        <WorkoutProfile items={workout.steps} ftp={ftp} />
      </summary>
      <div className="flex flex-col gap-2 px-5 pb-5 pt-1">
        <WorkoutSteps workout={workout} ftp={ftp} />
        {/* A plain <a>, not next/link: the route answers with a file, not a
            page, so there is nothing for client-side navigation to show.
            Hidden without an FTP, because the route can't compute watts then. */}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {ftp !== null && (
            <a
              href={`/workouts/${workout.id}/fit`}
              download
              className={`${buttonSecondary} py-1.5`}
            >
              Download .FIT
            </a>
          )}
          <PlanWorkoutForm workoutId={workout.id} today={today} />
        </div>
      </div>
    </details>
  );
}

// The workout's steps as a timeline, in Warm-up / Main set / Cool-down
// containers. Shared by the workout library and the dashboard.
export function WorkoutSteps({
  workout,
  ftp,
}: {
  workout: StoredWorkout;
  ftp: number | null;
}) {
  return (
    <>
      {phases(workout).map((phase) => (
        <section
          key={phase.title}
          className="rounded-row border border-line-subtle bg-canvas/40 px-3 py-2.5"
        >
          <h3 className={`${label} mb-1`}>{phase.title}</h3>
          {/* A line between entries, but not between the steps inside a
            block, so a block still reads as one unit. */}
          <ol className="divide-y divide-line-subtle">
            {phase.items.map(({ item, startS }, i) => (
              <li key={i} className="py-0.5">
                {item.type === "step" ? (
                  <StepRow step={item} ftp={ftp} time={clock(startS)} />
                ) : (
                  // A repeat block: the count on its own line at the block's
                  // start time, the steps (written once) indented below it.
                  <>
                    <div className="grid grid-cols-[2.5rem_1fr] gap-3 py-1 text-sm">
                      <span className="text-xs tabular-nums text-muted">
                        {clock(startS)}
                      </span>
                      <span className="font-semibold tabular-nums">
                        {item.repetitions} ×
                      </span>
                    </div>
                    <ol>
                      {item.steps.map((step, j) => (
                        <li key={j}>
                          <StepRow step={step} ftp={ftp} indent />
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}

function StepRow({
  step,
  ftp,
  time = "",
  indent = false,
}: {
  step: WorkoutStep;
  ftp: number | null;
  time?: string;
  indent?: boolean;
}) {
  return (
    <div className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-1 text-sm">
      <span className="text-xs tabular-nums text-muted">{time}</span>
      <span className={`flex items-center gap-2 ${indent ? "pl-5" : ""}`}>
        <span
          aria-hidden="true"
          className={`size-2 shrink-0 rounded-full ${ZONE_BG[zoneOf(step) - 1]}`}
        />
        {stepName(step)}
      </span>
      <span className="tabular-nums">
        <span className="text-muted">{formatStepDuration(step.durationS)}</span>{" "}
        · {intensity(step, ftp)}
      </span>
    </div>
  );
}

// "VO2max · 2 min · 391 W" for the profile tooltips.
function stepSummary(step: WorkoutStep, ftp: number | null): string {
  return [
    stepName(step),
    formatStepDuration(step.durationS),
    intensity(step, ftp),
  ].join(" · ");
}

// An intensity profile, like the ones in JOIN or MyWhoosh: one bar per step as
// ridden (blocks repeated), width = duration, height = % FTP, color = power
// zone. Height and color say the same thing, so the profile also reads without
// telling the colors apart.

// Capped so sprints don't flatten everything else.
const PROFILE_MAX_PCT = 160;

// Full class names, so Tailwind finds them in the source (it can't build
// `bg-zone-${n}` on the fly). Index = zone number - 1.
export const ZONE_BG = [
  "bg-zone-1",
  "bg-zone-2",
  "bg-zone-3",
  "bg-zone-4",
  "bg-zone-5",
  "bg-zone-6",
  "bg-zone-7",
];

// pctFtp is relative to FTP, so it works as a power value with an FTP of 100
// (the same trick as in workoutTss).
function zoneOf(step: WorkoutStep): number {
  return zoneFor(step.pctFtp, 100, POWER_ZONES).zone;
}

function zoneName(step: WorkoutStep): string {
  return zoneFor(step.pctFtp, 100, POWER_ZONES).name;
}

export function WorkoutProfile({
  items,
  ftp,
}: {
  items: WorkoutItem[];
  ftp: number | null;
}) {
  const ridden = items.flatMap((item) =>
    item.type === "step"
      ? [item]
      : Array.from({ length: item.repetitions }, () => item.steps).flat(),
  );
  const totalS = ridden.reduce((sum, step) => sum + step.durationS, 0);
  // Where each bar's middle sits (0 = left edge, 1 = right edge), so tooltips
  // near the edges open inwards instead of being cut off by the card.
  const centers = ridden.map((step, i) => {
    const beforeS = ridden
      .slice(0, i)
      .reduce((sum, earlier) => sum + earlier.durationS, 0);
    return (beforeS + step.durationS / 2) / totalS;
  });

  return (
    <div className="flex h-14 w-full items-end gap-px">
      {ridden.map((step, i) => {
        const tooltipPosition =
          centers[i] < 0.2
            ? "left-0"
            : centers[i] > 0.8
              ? "right-0"
              : "left-1/2 -translate-x-1/2";
        return (
          // The hover area is the full height of the profile, not just the
          // colored bar, so short and narrow steps are still easy to hit.
          <div
            key={i}
            className="group/bar relative flex h-full items-end"
            style={{ flexGrow: step.durationS, flexBasis: 0 }}
          >
            <div
              className={`w-full rounded-t-[2px] ${ZONE_BG[zoneOf(step) - 1]} group-hover/bar:brightness-125`}
              style={{
                height: `${(Math.min(step.pctFtp, PROFILE_MAX_PCT) / PROFILE_MAX_PCT) * 100}%`,
              }}
            />
            <span
              role="tooltip"
              className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md border border-line-strong bg-canvas px-2 py-1 text-xs tabular-nums text-fg shadow-lg group-hover/bar:block ${tooltipPosition}`}
            >
              {stepSummary(step, ftp)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
