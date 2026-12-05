import type { Workout } from "../workouts/types.ts";
import { targetWatts } from "../workouts/power.ts";
import {
  Encoder,
  Profile,
  type FileIdMesg,
  type WorkoutMesg,
  type WorkoutStepMesg,
} from "@garmin/fitsdk";

const FIT_WATTS_OFFSET = 1000;

export function workoutFitFile(workout: Workout, ftp: number): Uint8Array {
  const encoder = new Encoder();

  const fileId: FileIdMesg = {
    type: "workout",
    manufacturer: "development",
    product: 0,
    timeCreated: new Date(),
    serialNumber: 542542,
  };

  const workoutMsg: WorkoutMesg = {
    sport: "cycling",
    wktName: workout.name,
    numValidSteps: workout.steps.length,
  };

  encoder.onMesg(Profile.MesgNum.FILE_ID, fileId);
  encoder.onMesg(Profile.MesgNum.WORKOUT, workoutMsg);

  for (let i = 0; i < workout.steps.length; i++) {
    const step = workout.steps[i];
    const workoutStepMsg: WorkoutStepMesg = {
      messageIndex: i,
      intensity: step.kind,
      durationType: "time",
      durationValue: step.durationS * 1000,
      targetType: "power",
      customTargetValueLow:
        Math.max(1, targetWatts(ftp, step.pctFtp - 5)) + FIT_WATTS_OFFSET,

      customTargetValueHigh:
        targetWatts(ftp, step.pctFtp + 5) + FIT_WATTS_OFFSET,
    };
    encoder.onMesg(Profile.MesgNum.WORKOUT_STEP, workoutStepMsg);
  }

  return encoder.close();
}
