import type { Workout, WorkoutItem, WorkoutStep } from "../workouts/types.ts";
import { targetWatts } from "../workouts/power.ts";
import {
  Encoder,
  Profile,
  type FileIdMesg,
  type WorkoutMesg,
  type WorkoutStepMesg,
} from "@garmin/fitsdk";

const FIT_WATTS_OFFSET = 1000;

function totalSteps(workout: Workout): number {
  return workout.steps.reduce((total, curr) => total + itemSteps(curr), 0);
}

function itemSteps(item: WorkoutItem): number {
  if (item.type === "step") return 1;
  return item.steps.length + 1;
}

function stepMessage(
  step: WorkoutStep,
  messageIndex: number,
  ftp: number,
): WorkoutStepMesg {
  return {
    messageIndex: messageIndex,
    intensity: step.kind,
    durationType: "time",
    durationValue: step.durationS * 1000,
    targetType: "power",
    customTargetValueLow:
      Math.max(1, targetWatts(ftp, step.pctFtp - 5)) + FIT_WATTS_OFFSET,

    customTargetValueHigh: targetWatts(ftp, step.pctFtp + 5) + FIT_WATTS_OFFSET,
  };
}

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
    numValidSteps: totalSteps(workout),
  };

  encoder.onMesg(Profile.MesgNum.FILE_ID, fileId);
  encoder.onMesg(Profile.MesgNum.WORKOUT, workoutMsg);

  let messageIndex = 0;

  for (const item of workout.steps) {
    if (item.type === "step") {
      const workoutStepMsg = stepMessage(item, messageIndex, ftp);
      encoder.onMesg(Profile.MesgNum.WORKOUT_STEP, workoutStepMsg);
      messageIndex++;
    } else {
      const jumpTarget = messageIndex;
      for (const step of item.steps) {
        const workoutStepMsg = stepMessage(step, messageIndex, ftp);
        encoder.onMesg(Profile.MesgNum.WORKOUT_STEP, workoutStepMsg);
        messageIndex++;
      }
      const repeatMsg: WorkoutStepMesg = {
        messageIndex: messageIndex,
        durationType: "repeatUntilStepsCmplt",
        durationValue: jumpTarget,
        targetValue: item.repetitions,
      };
      encoder.onMesg(Profile.MesgNum.WORKOUT_STEP, repeatMsg);
      messageIndex++;
    }
  }

  return encoder.close();
}

export function fitFileName(workout: Workout): string {
  const name = workout.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (name.length === 0) return "workout.fit";
  return name + ".fit";
}
