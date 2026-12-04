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
  it("return the total amount of a steps in seconds", () => {
    const steps: WorkoutStep[] = [
      step("warmup", 600, 60),
      step("interval", 240, 110),
    ];

    expect(workoutDurationS({ name: "bingo", steps })).toBe(840);
  });

  it("return 0 when workoutsteps is empty", () => {
    const steps: WorkoutStep[] = [];
    expect(workoutDurationS({ name: "test", steps })).toBe(0);
  });
});
