import { describe, it, expect } from "vitest";
import { workoutDurationS } from "./duration";
import type { WorkoutStep, WorkoutStepKind } from "./types";

function step(
  kind: WorkoutStepKind,
  durationS: number,
  pctFtp: number,
): WorkoutStep {
  return { kind, durationS, pctFtp };
}

describe("workoutDurationS", () => {
  it("returns the total duration of all steps in seconds", () => {
    const steps: WorkoutStep[] = [
      step("warmup", 600, 60),
      step("interval", 240, 110),
    ];

    expect(workoutDurationS({ name: "bingo", steps, focus: "vo2max" })).toBe(
      840,
    );
  });

  it("returns 0 when the workout has no steps", () => {
    const steps: WorkoutStep[] = [];
    expect(workoutDurationS({ name: "test", steps, focus: "vo2max" })).toBe(0);
  });
});
