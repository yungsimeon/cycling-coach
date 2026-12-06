import type { Workout, WorkoutItem } from "./types";

export function workoutDurationS(workout: Workout): number {
  return workout.steps.reduce(
    (total, currItem) => total + itemDurationS(currItem),
    0,
  );
}

// A repeat block lasts its inner steps times the number of repetitions.
function itemDurationS(item: WorkoutItem): number {
  if (item.type === "step") return item.durationS;
  return (
    item.repetitions *
    item.steps.reduce((totalDur, currStep) => totalDur + currStep.durationS, 0)
  );
}
