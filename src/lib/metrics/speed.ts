import type { RideSample } from "../fit/types";

const MAX_VALID_SPEED_MPS = 36; // that's 130km/h, matches the DB constraint on rides.peak_speed_mps
const MPS_TO_KMH = 3.6;

export function averageSpeedKmh(
  distanceM: number | null,
  movingTimeS: number,
): number | null {
  if (distanceM === null || movingTimeS === 0) return null;
  return mpsToKmh(distanceM / movingTimeS);
}

export function getPeakSpeedMps(samples: RideSample[]): number | null {
  const speeds: number[] = [];
  for (const sample of samples) {
    if (sample.speedMps === null || sample.speedMps > MAX_VALID_SPEED_MPS)
      continue;
    speeds.push(sample.speedMps);
  }
  if (speeds.length === 0) return null;
  return speeds.reduce((acc, currVal) => Math.max(acc, currVal));
}

export function fastestDistanceS(
  samples: RideSample[],
  distanceM: number,
): number | null {
  const filteredDistances: [time: Date, distanceM: number][] = [];
  for (const sample of samples) {
    if (sample.distanceM === null) continue;
    filteredDistances.push([sample.timestamp, sample.distanceM]);
  }
  if (filteredDistances.length === 0) return null;
  if (
    filteredDistances[filteredDistances.length - 1][1] -
      filteredDistances[0][1] <
    distanceM
  )
    return null;

  let fastest: number = Infinity;
  for (let i = 0; i < filteredDistances.length; i++) {
    for (let j = i + 1; j < filteredDistances.length; j++) {
      const startDistance = filteredDistances[i][1];
      const endDistance = filteredDistances[j][1];
      const startTimeS = filteredDistances[i][0].getTime() / 1000;
      const endTimeS = filteredDistances[j][0].getTime() / 1000;
      if (endDistance - startDistance >= distanceM) {
        const currentTime = endTimeS - startTimeS;
        if (currentTime < fastest) {
          fastest = currentTime;
        }
        break;
      }
    }
  }
  if (fastest === Infinity) return null;
  else return fastest;
}

export function mpsToKmh(speed: number): number {
  return speed * MPS_TO_KMH;
}
