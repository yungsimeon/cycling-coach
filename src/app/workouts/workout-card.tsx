import { workoutDurationS } from "@/lib/workouts/duration";
import { workoutTss } from "@/lib/workouts/tss";
import {
  formatDuration,
  formatStepDuration,
  formatTss,
} from "@/lib/format/units";
import { POWER_ZONES, zoneFor } from "@/lib/metrics/zones";
import { targetWatts } from "@/lib/workouts/power";
import type {
  StoredWorkout,
  WorkoutItem,
  WorkoutStep,
  WorkoutStepKind,
} from "@/lib/workouts/types";

const KIND_LABELS: Record<WorkoutStepKind, string> = {
  warmup: "Warm-up",
  interval: "Interval",
  recovery: "Recovery",
  cooldown: "Cool-down",
};

// One workout in the list. The summary row (name, profile, duration, TSS) is
// always visible; the steps open on click. <details> needs no JavaScript, so
// this stays a server component. ftp is null when the user hasn't set one;
// then only % of FTP is shown.
export default function WorkoutCard({
  workout,
  ftp,
}: {
  workout: StoredWorkout;
  ftp: number | null;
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
      <ol className="flex flex-col gap-1 px-5 pb-4 pt-1">
        {workout.steps.map((item, i) => (
          <li key={i}>
            {item.type === "step" ? (
              <StepRow step={item} ftp={ftp} />
            ) : (
              // A repeat block: the inner steps once, framed, with the count.
              <div className="rounded-row border border-line-strong px-3 py-2">
                <p className="mb-1 text-xs font-semibold tabular-nums text-accent">
                  {item.repetitions} ×
                </p>
                <ol className="flex flex-col gap-1">
                  {item.steps.map((step, j) => (
                    <li key={j}>
                      <StepRow step={step} ftp={ftp} />
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}

function StepRow({ step, ftp }: { step: WorkoutStep; ftp: number | null }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-sm">
      <span className={step.kind === "interval" ? "text-fg" : "text-muted"}>
        {KIND_LABELS[step.kind]}
      </span>
      <span className="tabular-nums text-muted">
        {formatStepDuration(step.durationS)} · {step.pctFtp} %
        {ftp !== null && (
          <>
            {" "}
            · <span className="text-fg">{targetWatts(ftp, step.pctFtp)} W</span>
          </>
        )}
      </span>
    </div>
  );
}

// "Interval · 4 min · 115 % · 391 W" for the profile tooltips.
function stepSummary(step: WorkoutStep, ftp: number | null): string {
  const parts = [
    KIND_LABELS[step.kind],
    formatStepDuration(step.durationS),
    `${step.pctFtp} %`,
  ];
  if (ftp !== null) parts.push(`${targetWatts(ftp, step.pctFtp)} W`);
  return parts.join(" · ");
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

function WorkoutProfile({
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
