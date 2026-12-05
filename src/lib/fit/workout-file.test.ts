import { describe, it, expect } from "vitest";
import { workoutFitFile } from "./workout-file";
import { Stream, Decoder } from "@garmin/fitsdk";
import type { Workout } from "../workouts/types";

const workout: Workout = {
  name: "4x4 VO2max",
  focus: "vo2max",
  steps: [
    { kind: "warmup", durationS: 600, pctFtp: 60 },
    { kind: "interval", durationS: 240, pctFtp: 110 },
    { kind: "recovery", durationS: 180, pctFtp: 50 },
    { kind: "interval", durationS: 240, pctFtp: 110 },
    { kind: "cooldown", durationS: 300, pctFtp: 3 }, // unrealistically low, to test the 1 W minimum
  ],
};

const workoutFile = workoutFitFile(workout, 340);
const stream = Stream.fromByteArray(Array.from(workoutFile));
const decoder = new Decoder(stream);
const isIntact = decoder.checkIntegrity(); // before read()
const { errors, messages } = decoder.read();

describe("workoutFitFile", () => {
  it("writes a valid FIT file", () => {
    expect(isIntact).toBe(true);
  });

  it("writes the workout name", () => {
    expect(messages.workoutMesgs?.[0]?.wktName).toBe("4x4 VO2max");
  });

  it("marks the file as a workout", () => {
    expect(messages.fileIdMesgs?.[0]?.type).toBe("workout");
  });

  it("writes one message per step", () => {
    expect(messages.workoutStepMesgs?.length).toBe(5);
  });

  it("writes the kind of each step", () => {
    expect(messages.workoutStepMesgs?.[0]?.intensity).toBe("warmup");
  });

  it("writes the step duration in milliseconds", () => {
    expect(messages.workoutStepMesgs?.[0]?.durationValue).toBe(600 * 1000);
  });

  it("writes the power range as watts plus the FIT offset", () => {
    expect(messages.workoutStepMesgs?.[0]?.customTargetValueLow).toBe(
      187 + 1000,
    );
    expect(messages.workoutStepMesgs?.[0]?.customTargetValueHigh).toBe(
      221 + 1000,
    );
  });

  it("writes at least 1 W for very low steps", () => {
    expect(messages.workoutStepMesgs?.[4]?.customTargetValueLow).toBe(1001);
  });
});
