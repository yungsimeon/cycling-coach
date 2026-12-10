import { workoutDurationS } from "./duration";
import type { StoredWorkout } from "./types";

export function similarWorkouts(
  current: StoredWorkout,
  all: StoredWorkout[],
  count: number,
): StoredWorkout[] {
  const sameFocus = all.filter(
    (workout) => current.focus === workout.focus && current.id !== workout.id,
  );

  const currentDuration = workoutDurationS(current);
  const suggested = sameFocus.sort(
    (a, b) =>
      Math.abs(workoutDurationS(a) - currentDuration) -
      Math.abs(workoutDurationS(b) - currentDuration),
  );

  return suggested.slice(0, count);
}
