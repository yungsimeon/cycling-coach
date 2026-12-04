import type { Workout } from "./types";
import { trainingStressScore } from "../metrics/power";

export function workoutTss(workout: Workout): number {
  return workout.steps.reduce(
    (totalStress, currStep) =>
      totalStress +
      trainingStressScore(currStep.durationS, currStep.pctFtp, 100), // pctFtp is relative to FTP, so treating it as power with an FTP of 100 gives IF = pctFtp / 100
    0,
  );
}
