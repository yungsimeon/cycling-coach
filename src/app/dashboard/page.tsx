import { createClient } from "@/lib/supabase/server";
import {
  fitnessTimeline,
  rampRate,
  rampZone,
  type RampZoneId,
  type RideTrainingLoad,
} from "@/lib/metrics/fitness";
import { addDays, daysBetween, localDay } from "@/lib/dates";
import {
  HEALTH_STATUSES,
  healthStatus,
  type HealthStatus,
} from "@/lib/health/status";
import type { StoredWorkout } from "@/lib/workouts/types";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import Link from "next/link";
import {
  buttonPrimary,
  buttonSecondary,
  card,
  label,
  page,
  pageTitle,
} from "@/components/ui/styles";
import FitnessChart, { type ChartPeriod } from "@/components/fitness-chart";
import { healthEventLabel } from "@/lib/health/event-types";
import { FORM_ZONES, formZone } from "@/lib/metrics/form";
import { toWorkout } from "@/lib/workouts/from-row";
import { workoutDurationS } from "@/lib/workouts/duration";
import { workoutTss } from "@/lib/workouts/tss";
import {
  formatDay,
  formatWeekday,
  formatDuration,
  formatSigned,
  formatTss,
} from "@/lib/format/units";
import {
  WorkoutProfile,
  WorkoutSteps,
  ZONE_BG,
} from "@/app/workouts/workout-card";
import { FOCUS_LABELS, FOCUS_ZONES } from "@/app/workouts/focus-labels";
import { similarWorkouts } from "@/lib/workouts/similar";
import SwapWorkout from "./swap-workout";
import DeletePlannedWorkout from "./delete-planned-workout";

const CHART_DAYS = 90;

export default function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  return (
    <main className={page}>
      <h1 className={`${pageTitle} mb-6`}>Dashboard</h1>
      <section className="mb-6">
        <Suspense
          fallback={<h2 className={`${label} mb-2`}>Today&apos;s workout</h2>}
        >
          <SelectedDayHeading searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<TodaySkeleton />}>
          <PlannedWorkout searchParams={searchParams} />
        </Suspense>
      </section>
      <section className="mb-6">
        <h2 className={`${label} mb-2`}>Next 7 days</h2>
        <Suspense fallback={<WeekSkeleton />}>
          <UpcomingWeek searchParams={searchParams} />
        </Suspense>
      </section>
      <section className="mb-6">
        <h2 className={`${label} mb-2`}>Your fitness</h2>
        <Suspense fallback={<FitnessSkeleton />}>
          <Fitness />
        </Suspense>
      </section>
      <div className={`${card} flex flex-col gap-1`}>
        <p className="text-2xs font-medium uppercase tracking-wider text-muted">
          Signed in as
        </p>
        <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
          <UserEmail />
        </Suspense>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/rides" className={`${card} hover:bg-surface-hover`}>
          <p className="text-sm font-semibold">Activities</p>
          <p className="mt-0.5 text-xs text-muted">
            Your uploaded rides and runs
          </p>
        </Link>
        <Link href="/profile" className={`${card} hover:bg-surface-hover`}>
          <p className="text-sm font-semibold">Profile</p>
          <p className="mt-0.5 text-xs text-muted">FTP and heart rate</p>
        </Link>
      </div>
    </main>
  );
}

async function UserEmail() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) redirect("/login");
  return <p className="text-sm font-semibold">{user.email}</p>;
}

async function Fitness() {
  await connection();
  const supabase = await createClient();
  // Both queries at once: neither needs the other's result.
  const [{ data, error }, { data: healthEvents, error: healthError }] =
    await Promise.all([
      supabase.from("rides").select("started_at, utc_offset_min, tss, hr_tss"),
      supabase.from("health_events").select("type, start_date, end_date, note"),
    ]);
  if (error) {
    console.error(error);
    return <p>Couldn&apos;t load fitness.</p>;
  }
  // The bands are extra context: if they fail to load, show the chart without them.
  if (healthError) console.error(healthError);
  const periods: ChartPeriod[] = (healthEvents ?? []).map((event) => ({
    start: event.start_date,
    end: event.end_date,
    label: healthEventLabel(event.type),
    note: event.note,
  }));
  const rides: RideTrainingLoad[] = data.map((ride) => ({
    start: new Date(ride.started_at),
    utcOffsetMin: ride.utc_offset_min,
    tss: ride.tss,
    hrTss: ride.hr_tss,
  }));
  const endDay = localDay(new Date(), null);
  const fitness = fitnessTimeline(rides, endDay);

  if (fitness.length === 0) {
    return (
      <div className={`${card} flex flex-col items-start gap-3`}>
        <div>
          <p className="text-sm font-semibold">No fitness data yet</p>
          <p className="mt-1 text-sm text-muted">
            Upload your first activity to see your fitness, fatigue and form.
          </p>
        </div>
        <Link href="/rides/upload" className={buttonPrimary}>
          Upload an activity
        </Link>
      </div>
    );
  }

  // The curve is calculated from all rides; the chart shows the recent part.
  const recent = fitness.slice(-CHART_DAYS);
  const today = fitness[fitness.length - 1];

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-3">
        <FitnessStat
          title="Fitness"
          value={Math.round(today.ctl).toString()}
          hint="≈ avg. daily TSS, last 6 weeks (CTL)"
          color="bg-fitness"
        />
        <FitnessStat
          title="Fatigue"
          value={Math.round(today.atl).toString()}
          hint="≈ avg. daily TSS, last 7 days (ATL)"
          color="bg-fatigue"
        />
        <FitnessStat
          title="Form"
          value={formatSigned(today.tsb)}
          hint="Going into today: yesterday's fitness − fatigue (TSB)"
          color="bg-form"
        />
      </div>

      <CoachSummary
        tsb={today.tsb}
        ramp={rampRate(fitness)}
        health={healthStatus(healthEvents ?? [], endDay)}
        today={endDay}
      />

      <div className={card}>
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <p className={label}>Fitness over time</p>
          <p className="text-xs text-muted">
            {recent.length < CHART_DAYS
              ? `Since ${formatDay(recent[0].date)}`
              : `Last ${CHART_DAYS} days`}
          </p>
        </div>
        <FitnessChart days={recent} periods={periods} />

        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-xs text-muted hover:text-fg">
            Show as table
          </summary>
          <div className="mt-3 max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="sticky top-0 bg-surface text-muted">
                <tr>
                  <th className="py-1.5 font-medium">Day</th>
                  <th className="py-1.5 text-right font-medium">Fitness</th>
                  <th className="py-1.5 text-right font-medium">Fatigue</th>
                  <th className="py-1.5 text-right font-medium">Form</th>
                </tr>
              </thead>
              <tbody>
                {[...recent].reverse().map((day) => (
                  <tr key={day.date} className="border-t border-line-subtle">
                    <td className="py-1.5">{formatDay(day.date)}</td>
                    <td className="py-1.5 text-right">{Math.round(day.ctl)}</td>
                    <td className="py-1.5 text-right">{Math.round(day.atl)}</td>
                    <td className="py-1.5 text-right">
                      {formatSigned(day.tsb)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}

function FitnessStat({
  title,
  value,
  hint,
  color,
}: {
  title: string;
  value: string;
  hint: string;
  color: string;
}) {
  return (
    <div className={card}>
      <p className={`${label} flex items-center gap-1.5`}>
        <span className={`h-0.5 w-3 rounded-full ${color}`} />
        {title}
      </p>
      <p className="mt-2 text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
        {value}
      </p>
      <p className="mt-1 hidden text-xs text-muted sm:block">{hint}</p>
    </div>
  );
}

// Visible range of the form scale. Purely visual: values outside are pinned to the edge.
const SCALE_MIN = -50;
const SCALE_MAX = 40;

// Plain-language summary of the numbers above: today's form and where fitness is heading.
// A health log status (sick, back from illness, travelling) comes first and, while
// resting, replaces the form advice: "fresh, go race" is wrong advice for someone with flu.
function CoachSummary({
  tsb,
  ramp,
  health,
  today,
}: {
  tsb: number;
  ramp: number | null;
  health: HealthStatus | null;
  today: string;
}) {
  return (
    <div className={card}>
      <p className={label}>Today in a nutshell</p>
      {health && <HealthNotice status={health} today={today} />}
      <div className="mt-3 flex flex-col divide-y divide-line-subtle">
        <div className="pb-5">
          <FormToday
            tsb={tsb}
            adviceOverride={
              health?.id === "resting"
                ? "Form advice is paused while you're resting."
                : undefined
            }
          />
        </div>
        <div className="pt-5">
          <FitnessTrend ramp={ramp} />
        </div>
      </div>
      <p className="mt-5 text-xs text-muted">
        Zones are coaching rules of thumb, not a diagnosis.
      </p>
    </div>
  );
}

// The health log status at the top of the summary, e.g. "Rest and recover · Sick since 7.10. · Cold".
function HealthNotice({
  status,
  today,
}: {
  status: HealthStatus;
  today: string;
}) {
  const { label: title, meaning } = HEALTH_STATUSES[status.id];
  const { event } = status;
  const type = healthEventLabel(event.type);

  let when: string;
  if (status.id === "returning" && event.end_date) {
    const days = daysBetween(event.end_date, today);
    when = `${type} until ${formatDay(event.end_date, "short")} · ended ${days === 1 ? "yesterday" : `${days} days ago`}`;
  } else if (event.end_date) {
    when = `${type} ${formatDay(event.start_date, "short")} – ${formatDay(event.end_date, "short")}`;
  } else {
    when = `${type} since ${formatDay(event.start_date, "short")}`;
  }

  return (
    <div className="mt-3 rounded-row border border-line-strong bg-surface-hover p-4">
      <p className="text-lg font-semibold">{title}</p>
      <p className="mt-0.5 text-xs text-muted">{when}</p>
      <p className="mt-2 text-sm text-fg/90">{meaning}</p>
      <Link
        href="/health"
        className="mt-2 inline-block text-xs text-muted underline-offset-4 hover:text-fg hover:underline"
      >
        Health log
      </Link>
    </div>
  );
}

// Arrow next to the trend label, so the direction reads at a glance.
const TREND_ARROW: Record<RampZoneId, string> = {
  tooFast: "↑",
  building: "↗",
  stable: "→",
  losing: "↘",
};

// How much fitness (CTL) changed over the last 7 days, in words.
function FitnessTrend({ ramp }: { ramp: number | null }) {
  if (ramp === null) {
    return (
      <>
        <p className="text-xs font-medium text-muted">Fitness trend</p>
        <p className="mt-1 text-sm text-muted">
          Not enough data yet: the trend needs at least 8 days of history.
        </p>
      </>
    );
  }
  // Same rule as the form: classify the value that's shown, so they always agree.
  const rounded = Math.round(ramp);
  const zone = rampZone(rounded);
  return (
    <>
      <p className="text-xs font-medium text-muted">Fitness trend</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-lg font-semibold">
          <span aria-hidden="true" className="mr-1.5 text-muted">
            {TREND_ARROW[zone.id]}
          </span>
          {zone.label}
        </span>
        <span className="text-sm tabular-nums text-muted">
          {formatSigned(rounded)} in 7 days
        </span>
      </p>
      <p className="mt-1 text-sm text-fg/90">{zone.meaning}</p>
    </>
  );
}

// Today's form zone in words, plus a scale showing where today's TSB sits among the zones.
function FormToday({
  tsb,
  adviceOverride,
}: {
  tsb: number;
  adviceOverride?: string;
}) {
  // Use the rounded value (the one the stat card shows), so number and zone always agree.
  const rounded = Math.round(tsb);
  const zone = formZone(rounded);

  // FORM_ZONES runs from high to low TSB; the scale reads left (low) to right (high).
  // Each zone ends where the zone above it starts.
  const segments = FORM_ZONES.map((z, i) => ({
    zone: z,
    from: Math.max(z.minTSB, SCALE_MIN),
    to: i === 0 ? SCALE_MAX : Math.min(FORM_ZONES[i - 1].minTSB, SCALE_MAX),
  })).reverse();
  const toPercent = (value: number) =>
    ((Math.min(Math.max(value, SCALE_MIN), SCALE_MAX) - SCALE_MIN) /
      (SCALE_MAX - SCALE_MIN)) *
    100;

  return (
    <>
      <p className="text-xs font-medium text-muted">
        Form going into today
        <span className="font-normal"> · before today&apos;s training</span>
      </p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-lg font-semibold">{zone.label}</span>
        <span className="text-sm tabular-nums text-muted">
          TSB {formatSigned(rounded)}
        </span>
      </p>
      {adviceOverride ? (
        <p className="mt-1 text-sm text-muted">{adviceOverride}</p>
      ) : (
        <p className="mt-1 text-sm text-fg/90">{zone.meaning}</p>
      )}

      {/* The words above carry the meaning; the scale is a visual aid only. */}
      <div className="mt-5" aria-hidden="true">
        <div className="relative">
          <div className="flex h-2 gap-0.5">
            {segments.map((s) => (
              <div
                key={s.zone.id}
                className={`h-full first:rounded-l-full last:rounded-r-full ${
                  s.zone.id === zone.id ? "bg-fg" : "bg-line-strong"
                }`}
                style={{ width: `${toPercent(s.to) - toPercent(s.from)}%` }}
              />
            ))}
          </div>
          <div
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-accent"
            style={{ left: `${toPercent(rounded)}%` }}
          />
        </div>
        <div className="mt-2 flex gap-0.5">
          {segments.map((s) => (
            <p
              key={s.zone.id}
              className={`truncate text-center text-2xs ${
                s.zone.id === zone.id ? "font-semibold text-fg" : "text-muted"
              }`}
              style={{ width: `${toPercent(s.to) - toPercent(s.from)}%` }}
            >
              {s.zone.label}
            </p>
          ))}
        </div>
      </div>
    </>
  );
}

function FitnessSkeleton() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${card} h-24 animate-pulse`} />
        ))}
      </div>
      <div className={`${card} h-72 animate-pulse`} />
      <div className={`${card} h-80 animate-pulse`} />
    </div>
  );
}

async function PlannedWorkout({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const selectedDay = await readSelectedDay(searchParams);
  const isToday = selectedDay === localDay(new Date(), null);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <p>Please log in again.</p>;

  const { data, error } = await supabase
    .from("planned_workouts")
    .select("id, day, source, workouts(*)")
    .eq("day", selectedDay)
    .maybeSingle();

  if (error) {
    console.error(error);
    return (
      <p className={`${card} text-sm text-muted`}>
        This workout couldn&apos;t be loaded.
      </p>
    );
  }
  if (data === null) {
    return (
      <div
        className={`${card} flex flex-wrap items-center justify-between gap-3`}
      >
        <p className="text-sm text-muted">
          {/* The date already ends with a dot ("17.12."), so no extra one. */}
          {isToday
            ? "Nothing planned for today."
            : `Nothing planned for ${formatWeekday(selectedDay)} ${formatDay(selectedDay, "short")}`}
        </p>
        <Link href="/workouts" className={buttonSecondary}>
          Plan a workout
        </Link>
      </div>
    );
  }

  const workout = toWorkout(data.workouts);
  if (workout === null) {
    return (
      <p className={`${card} text-sm text-muted`}>
        This workout couldn&apos;t be loaded.
      </p>
    );
  }

  // The FTP turns the profile's tooltips into watts and enables the download.
  const { data: profile } = await supabase
    .from("profiles")
    .select("ftp")
    .maybeSingle();
  const ftp = profile?.ftp ?? null;

  // Swap suggestions: similar workouts from everything this user can see
  // (library + own). Rows that fail validation are simply left out here.
  const { data: rows } = await supabase.from("workouts").select("*");
  const all = (rows ?? []).flatMap((row) => toWorkout(row) ?? []);
  const suggestions = similarWorkouts(workout, all, 3).map((suggestion) => ({
    workout: suggestion,
    summary: `${formatDuration(workoutDurationS(suggestion))} · ${formatTss(workoutTss(suggestion))} TSS`,
  }));

  return (
    <div className={`${card} flex flex-col gap-4`}>
      <div>
        <p className={label}>{FOCUS_LABELS[workout.focus]}</p>
        <p className="mt-1 text-lg font-semibold">{workout.name}</p>
        <p className="mt-0.5 text-sm tabular-nums text-muted">
          {formatDuration(workoutDurationS(workout))} ·{" "}
          {formatTss(workoutTss(workout))} TSS
        </p>
      </div>
      <WorkoutProfile items={workout.steps} ftp={ftp} />
      {/* The same step timeline as in the library, folded away by default so
          the dashboard stays short. key: start closed again on another day. */}
      <details key={workout.id} className="group/steps">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-muted hover:text-fg [&::-webkit-details-marker]:hidden">
          <span
            aria-hidden="true"
            className="transition-transform group-open/steps:rotate-90"
          >
            ›
          </span>
          <span className="group-open/steps:hidden">Show steps</span>
          <span className="hidden group-open/steps:inline">Hide steps</span>
        </summary>
        <div className="mt-3 flex flex-col gap-2">
          <WorkoutSteps workout={workout} ftp={ftp} />
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-2">
        {/* A plain <a>: the route answers with a file, not a page. */}
        {ftp !== null && (
          <a
            href={`/workouts/${workout.id}/fit`}
            download
            className={buttonPrimary}
          >
            Download .FIT
          </a>
        )}
        <SwapWorkout plannedId={data.id} suggestions={suggestions} ftp={ftp} />
        <Link href="/workouts" className={buttonSecondary}>
          All workouts
        </Link>
        {/* Pushed to the right, away from the everyday buttons. */}
        <div className="ml-auto">
          <DeletePlannedWorkout id={data.id} />
        </div>
      </div>
    </div>
  );
}

type DashboardSearchParams = Promise<{ day?: string }>;

// The day picked in the week calendar (?day=YYYY-MM-DD), or today. The URL can
// hold anything, so a value that isn't a real date falls back to today.
async function readSelectedDay(
  searchParams: DashboardSearchParams,
): Promise<string> {
  await connection();
  const { day } = await searchParams;
  const parsed = z.iso.date().safeParse(day);
  return parsed.success ? parsed.data : localDay(new Date(), null);
}

// "Today's workout", or e.g. "Thu 17.12." for another selected day.
async function SelectedDayHeading({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  const day = await readSelectedDay(searchParams);
  const today = localDay(new Date(), null);
  return (
    <h2 className={`${label} mb-2`}>
      {day === today
        ? "Today's workout"
        : `${formatWeekday(day)} ${formatDay(day, "short")}`}
    </h2>
  );
}

function TodaySkeleton() {
  return <div className={`${card} h-48 animate-pulse`} aria-busy="true" />;
}

async function UpcomingWeek({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  const selectedDay = await readSelectedDay(searchParams);
  const today = localDay(new Date(), null);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <p>Please log in again.</p>;

  const { data, error } = await supabase
    .from("planned_workouts")
    .select("id, day, source, workouts(*)")
    .gte("day", today)
    .lte("day", addDays(today, 6))
    .order("day");

  if (error) {
    console.error(error);
    return (
      <p className={`${card} text-sm text-muted`}>
        Your week couldn&apos;t be loaded.
      </p>
    );
  }

  const week: { id: string; day: string; workout: StoredWorkout }[] = [];
  for (const row of data) {
    const workout = toWorkout(row.workouts);
    if (workout === null) continue;
    week.push({ id: row.id, day: row.day, workout });
  }

  if (week.length === 0) {
    return (
      <div
        className={`${card} flex flex-wrap items-center justify-between gap-3`}
      >
        <p className="text-sm text-muted">
          Nothing planned for the next 7 days.
        </p>
        <Link href="/workouts" className={buttonSecondary}>
          Plan a workout
        </Link>
      </div>
    );
  }

  // All 7 days, not only the planned ones: a day without an entry in `week`
  // is a rest day, and showing it makes gaps in the plan visible.
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));

  // A week calendar: one column per day. Scrolls sideways on narrow
  // screens instead of squeezing seven columns onto a phone.
  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1">
      <ol className="grid min-w-[36rem] grid-cols-7 gap-1.5">
        {days.map((day) => {
          const isToday = day === today;
          const isSelected = day === selectedDay;
          const workout = week.find((entry) => entry.day === day)?.workout;
          return (
            <li key={day} className="flex">
              {/* A link, so the selected day lives in the URL: the server
                  renders the card above for it, and back/reload keep it.
                  scroll={false} keeps the page where it is. */}
              <Link
                href={isToday ? "/dashboard" : `/dashboard?day=${day}`}
                scroll={false}
                aria-current={isSelected ? "date" : undefined}
                className={`flex min-h-36 w-full flex-col gap-2 rounded-row border p-2 ${isSelected ? "border-accent/60 bg-accent/5" : "border-line bg-surface hover:bg-surface-hover"}`}
              >
                <div className="flex items-baseline justify-between">
                  <span
                    className={`text-2xs font-medium uppercase tracking-wider ${isToday ? "text-accent" : "text-muted"}`}
                  >
                    {isToday ? "Today" : formatWeekday(day)}
                  </span>
                  <span
                    className={`text-lg font-semibold tabular-nums ${isToday ? "text-accent" : "text-fg"}`}
                  >
                    {Number(day.slice(8, 10))}
                  </span>
                </div>
                {workout ? (
                  <div
                    className="flex flex-1 flex-col gap-1 rounded-md bg-canvas/60 p-1.5"
                    title={`${workout.name} · ${FOCUS_LABELS[workout.focus]} · ${formatTss(workoutTss(workout))} TSS`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-1 w-full rounded-full ${ZONE_BG[FOCUS_ZONES[workout.focus] - 1]}`}
                    />
                    <p className="line-clamp-3 text-xs font-medium leading-snug">
                      {workout.name}
                    </p>
                    <p className="mt-auto text-2xs tabular-nums text-muted">
                      {formatDuration(workoutDurationS(workout))}
                    </p>
                  </div>
                ) : (
                  <p className="flex flex-1 items-center justify-center text-2xs text-muted">
                    Rest
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function WeekSkeleton() {
  return <div className={`${card} h-36 animate-pulse`} aria-busy="true" />;
}
