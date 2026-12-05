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
  it("adds up the training stress of all steps", () => {
    const steps = [
      step("warmup", 600, 60),
      step("interval", 240, 110),
      step("recovery", 120, 40),
      step("interval", 240, 110),
    ];
    expect(
      workoutTss({ name: "Bingo", steps, focus: "threshold" }),
    ).toBeCloseTo(22.67, 1);
  });

  it("returns 0 when the workout has no steps", () => {
    const steps: WorkoutStep[] = [];
    expect(workoutTss({ name: "Test", steps, focus: "threshold" })).toBe(0);
  });

  it("returns 100 for one hour at FTP", () => {
    const steps = [step("interval", 3600, 100)];
    expect(workoutTss({ name: "Bingo", steps, focus: "threshold" })).toBe(100);
  });

  it("returns 25 for one hour at 50 % of FTP", () => {
    const steps = [step("interval", 3600, 50)];
    expect(workoutTss({ name: "Bingo", steps, focus: "threshold" })).toBe(25);
  });
});
