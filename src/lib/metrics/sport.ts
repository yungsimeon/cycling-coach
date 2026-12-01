import type { Ride } from "../fit/types";

export function isRun(sport: string): boolean {
  if (sport === "running") return true;
  else return false;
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
