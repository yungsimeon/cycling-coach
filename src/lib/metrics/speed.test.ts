import { describe, it, expect } from "vitest";
import { fastestDistanceS } from "./speed";
import type { RideSample } from "../fit/types";

function sample(seconds: number, distanceM: number | null): RideSample {
  return {
    timestamp: new Date(seconds * 1000),
    power: null,
    heartRate: null,
    cadence: null,
    speedMps: null,
    distanceM,
    altitudeM: null,
    latitude: null,
    longitude: null,
  };
}

describe("fastestDistanceS", () => {
  it("returns the time of a steady stretch that is exactly the target distance", () => {
    const samples = [
      sample(0, 0),
      sample(10, 250),
      sample(20, 500),
      sample(30, 750),
      sample(40, 1000),
    ];
    expect(fastestDistanceS(samples, 1000)).toBe(40);
  });

  it("returns the fastest stretch in the middle", () => {
    const samples = [
      sample(0, 0),
      sample(10, 250),
      sample(15, 400),
      sample(30, 750),
      sample(73, 1400),
      sample(300, 2000),
    ];
    expect(fastestDistanceS(samples, 1000)).toBe(58);
  });

  it("returns null for activities shorter than specified distance", () => {
    const samples = [
      sample(0, 0),
      sample(10, 250),
      sample(15, 400),
      sample(30, 750),
      sample(73, 1400),
      sample(300, 2000),
    ];
    expect(fastestDistanceS(samples, 3000)).toBe(null);
  });

  it("returns null if samples array (activity) is empty", () => {
    const samples: RideSample[] = [];
    expect(fastestDistanceS(samples, 1000)).toBe(null);
  });

  it("filters our samples with distancM: null", () => {
    const samples = [
      sample(0, 0),
      sample(10, 250),
      sample(20, 500),
      sample(30, null),
      sample(40, 1000),
    ];
    expect(fastestDistanceS(samples, 1000)).toBe(40);
  });
});
