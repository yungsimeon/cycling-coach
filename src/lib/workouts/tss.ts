import type { Workout, WorkoutItem } from "./types";
import { trainingStressScore } from "../metrics/power";

export function workoutTss(workout: Workout): number {
  return workout.steps.reduce(
    (total, currItem) => total + itemTss(currItem),
    0,
  );
}

function itemTss(item: WorkoutItem): number {
  // pctFtp is relative to FTP, so treating it as power with an FTP of 100
  // gives IF = pctFtp / 100.
  if (item.type === "step")
    return trainingStressScore(item.durationS, item.pctFtp, 100);
  return (
    item.repetitions *
    item.steps.reduce(
      (total, currStep) =>
        total + trainingStressScore(currStep.durationS, currStep.pctFtp, 100),
      0,
    )
  );
}
