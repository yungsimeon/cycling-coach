import type { Workout } from "./types";

export function workoutDurationS(workout: Workout): number {
  return workout.steps.reduce((totalS, step) => totalS + step.durationS, 0);
}
