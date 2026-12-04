import { describe, it, expect } from "vitest";
import { workoutTss } from "./tss";
import type { WorkoutStep, WorkoutStepKind } from "./types";

function step(
  kind: WorkoutStepKind,
  durationS: number,
  pctFtp: number,
): WorkoutStep {
  return { kind, durationS, pctFtp };
}

describe("workoutTss", () => {
  it("return summed training stress of all workout steps", () => {
    const steps = [
      step("warmup", 600, 60),
      step("interval", 240, 110),
      step("recovery", 120, 40),
      step("interval", 240, 110),
    ];
    expect(workoutTss({ name: "Bingo", steps })).toBeCloseTo(22.67, 1);
  });

  it("return 0 if workout steps are empty", () => {
    const steps: WorkoutStep[] = [];
    expect(workoutTss({ name: "Test", steps })).toBe(0);
  });

  it("return 100 for 1h at 100%", () => {
    const steps = [step("interval", 3600, 100)];
    expect(workoutTss({ name: "Bingo", steps })).toBe(100);
  });

  it("return 25 for 1h at 50%", () => {
    const steps = [step("interval", 3600, 50)];
    expect(workoutTss({ name: "Bingo", steps })).toBe(25);
  });
});
