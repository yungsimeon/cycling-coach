import { describe, it, expect } from "vitest";
import { workoutDurationS } from "./duration";
import type { WorkoutStep, WorkoutStepKind, WorkoutItem } from "./types";

function step(
  kind: WorkoutStepKind,
  durationS: number,
  pctFtp: number,
): WorkoutStep {
  return { type: "step", kind, durationS, pctFtp };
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

  it("counts the steps inside a repeat block once per repetition", () => {
    const steps: WorkoutItem[] = [
      step("warmup", 600, 60),
      {
        type: "repeat",
        repetitions: 4,
        steps: [step("interval", 240, 115), step("recovery", 180, 55)],
      },
      step("cooldown", 300, 50),
    ];
    expect(workoutDurationS({ name: "test", steps, focus: "vo2max" })).toBe(
      2580,
    );
  });
});
