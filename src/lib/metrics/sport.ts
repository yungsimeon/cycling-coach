import type { Ride } from "../fit/types";

export type SportFilter = "running" | "cycling";

export function isRun(sport: string): boolean {
  if (sport === "running") return true;
  else return false;
}

export function sportFilter(
  value: string | string[] | undefined,
): SportFilter | null {
  if (value === "running") return "running";
  if (value === "cycling") return "cycling";
  else return null;
}

export function withoutPower(ride: Ride): Ride {
  return {
    ...ride,
    samples: ride.samples.map((sample) => ({
      ...sample,
      power: null,
    })),
  };
}
