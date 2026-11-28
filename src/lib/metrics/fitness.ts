export type RideTrainingLoad = {
  start: Date;
  utcOffsetMin: number | null;
  tss: number | null;
  hrTss: number | null;
};

export type DailyLoad = {
  date: string; // string format (YYYY-MM-DD), local day
  tss: number;
};

export type FitnessDay = {
  date: string;
  ctl: number; // fitness
  atl: number; // fatigue
  tsb: number; // form (CTL - ATL)
};

export type RampZoneId = "losing" | "stable" | "building" | "tooFast";

export type RampZone = {
  id: RampZoneId;
  label: string;
  meaning: string;
  minChange: number;
};

// How fast fitness (CTL) changed over the last 7 days. Ordered from high to low:
// the first zone whose minChange the value reaches wins (lower bound belongs to the zone).
// Rules of thumb from coaching practice (TrainingPeaks / intervals.icu), not study results.
export const RAMP_ZONES: RampZone[] = [
  {
    id: "tooFast",
    label: "Too fast",
    meaning: "Higher risk of overtraining and injury",
    minChange: 8,
  },
  {
    id: "building",
    label: "Building",
    meaning: "Healthy progress - your fitness is growing",
    minChange: 3,
  },
  {
    id: "stable",
    label: "Stable",
    meaning: "Your fitness is holding steady",
    minChange: -3,
  },
  {
    id: "losing",
    label: "Losing fitness",
    meaning: "Less training than before, e.g. a break or illness",
    minChange: -Infinity,
  },
];

const DAYS_FOR_CTL = 42; //CTL represents long-term fitness, calculated as a 42-day exponentially weighted average of daily training load
const DAYS_FOR_ATL = 7; // ATL represents short-term fatigue, calculated as a 7-day exponentially weighted average

const RAMP_DAYS = 7; // for change of ctl over the last week

export const MS_PER_MINUTE = 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function sumDailyLoad(activities: RideTrainingLoad[]): DailyLoad[] {
  const load = new Map<string, number>();
  for (const ride of activities) {
    const tss = ride.tss ?? ride.hrTss ?? 0;
    const day = localDay(ride.start, ride.utcOffsetMin);
    const currentLoad = load.get(day) ?? 0;
    const totalLoad = currentLoad + tss;

    load.set(day, totalLoad);
  }
  const entries = Array.from(load.entries());
  return entries.map(([date, tss]) => {
    return {
      date: date,
      tss: tss,
    };
  });
}

export function fillMissingDays(
  loads: DailyLoad[],
  endDate: string,
): DailyLoad[] {
  if (loads.length === 0) return [];

  const dailyLoads: DailyLoad[] = [];
  const tssByDay = new Map(loads.map((load) => [load.date, load.tss]));

  const earliestDay = loads.reduce((acc, currVal) =>
    currVal.date < acc.date ? currVal : acc,
  ).date;
  let currentDay = earliestDay;
  while (currentDay <= endDate) {
    dailyLoads.push({ date: currentDay, tss: tssByDay.get(currentDay) ?? 0 });
    currentDay = nextDay(currentDay);
  }
  return dailyLoads;
}

export function calculateFitness(dailyLoads: DailyLoad[]): FitnessDay[] {
  const daysFitness: FitnessDay[] = [];
  let ctl = 0;
  let atl = 0;

  for (const load of dailyLoads) {
    const date = load.date;
    const tsb = ctl - atl;

    ctl = ctl + (load.tss - ctl) / DAYS_FOR_CTL;
    atl = atl + (load.tss - atl) / DAYS_FOR_ATL;
    daysFitness.push({ date, ctl, atl, tsb });
  }
  return daysFitness;
}

export function fitnessTimeline(
  rides: RideTrainingLoad[],
  endDay: string,
): FitnessDay[] {
  const dailyLoads = sumDailyLoad(rides);
  const completeDailyLoads = fillMissingDays(dailyLoads, endDay);
  return calculateFitness(completeDailyLoads);
}

export function localDay(start: Date, utcOffsetMin: number | null): string {
  const utcOffsetMs = (utcOffsetMin ?? 0) * MS_PER_MINUTE;
  return new Date(utcOffsetMs + start.getTime()).toISOString().slice(0, 10);
}

export function rampRate(fitnessDays: FitnessDay[]): number | null {
  if (fitnessDays.length < RAMP_DAYS + 1) return null;
  return (
    fitnessDays[fitnessDays.length - 1].ctl -
    fitnessDays[fitnessDays.length - (RAMP_DAYS + 1)].ctl
  );
}

export function rampZone(change: number): RampZone {
  for (const zone of RAMP_ZONES) {
    if (change >= zone.minChange) return zone;
  }
  throw new Error(`No ramp zone found for ${change}`);
}

function nextDay(day: string): string {
  const dayMs = new Date(day).getTime();
  const nextDayMs = dayMs + MS_PER_DAY;
  return new Date(nextDayMs).toISOString().slice(0, 10);
}
