import { describe, it, expect } from "vitest";
import { fitFileName, workoutFitFile } from "./workout-file";
import { Stream, Decoder } from "@garmin/fitsdk";
import type { Workout } from "../workouts/types";

const workout: Workout = {
  name: "4x4 VO2max",
  focus: "vo2max",
  steps: [
    { type: "step", kind: "warmup", durationS: 600, pctFtp: 60 },
    { type: "step", kind: "interval", durationS: 240, pctFtp: 110 },
    { type: "step", kind: "recovery", durationS: 180, pctFtp: 50 },
    { type: "step", kind: "interval", durationS: 240, pctFtp: 110 },
    { type: "step", kind: "cooldown", durationS: 300, pctFtp: 3 }, // unrealistically low, to test the 1 W minimum
  ],
};

const repeatWorkout: Workout = {
  name: "4x4 with repeat",
  focus: "vo2max",
  steps: [
    // Three warm-up steps, so the block starts at index 3 and the jump target
    // can't be right by accident.
    { type: "step", kind: "warmup", durationS: 600, pctFtp: 60 },
    { type: "step", kind: "warmup", durationS: 300, pctFtp: 70 },
    { type: "step", kind: "warmup", durationS: 120, pctFtp: 90 },
    {
      type: "repeat",
      repetitions: 4,
      steps: [
        { type: "step", kind: "interval", durationS: 240, pctFtp: 115 },
        { type: "step", kind: "recovery", durationS: 180, pctFtp: 55 },
      ],
    },
    { type: "step", kind: "cooldown", durationS: 300, pctFtp: 50 },
  ],
};

function decode(workout: Workout) {
  const workoutFile = workoutFitFile(workout, 340);
  const stream = Stream.fromByteArray(Array.from(workoutFile));
  const decoder = new Decoder(stream);
  const isIntact = decoder.checkIntegrity(); // before read()
  const { messages } = decoder.read();
  return { isIntact, messages };
}

const { isIntact, messages } = decode(workout);
const { isIntact: repeatIsIntact, messages: repeatMessages } =
  decode(repeatWorkout);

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

// Expected messages: warm-ups 0–2, interval 3, recovery 4, repeat 5, cool-down 6.
describe("workoutFitFile with a repeat block", () => {
  it("writes a valid FIT file", () => {
    expect(repeatIsIntact).toBe(true);
  });

  it("counts the repeat step in numValidSteps", () => {
    expect(repeatMessages.workoutMesgs?.[0]?.numValidSteps).toBe(7);
  });

  it("writes the block's steps only once", () => {
    expect(repeatMessages.workoutStepMesgs?.length).toBe(7);
  });

  it("writes a repeat step that jumps back to the block's first step", () => {
    const repeatStep = repeatMessages.workoutStepMesgs?.[5];
    expect(repeatStep?.durationType).toBe("repeatUntilStepsCmplt");
    expect(repeatStep?.durationValue).toBe(3);
    expect(repeatStep?.targetValue).toBe(4);
  });
});

describe("fitFileName", () => {
  // Only the name matters here, so every case reuses `workout` with a new name.
  function fileNameFor(name: string): string {
    return fitFileName({ ...workout, name });
  }

  it("lowercases the name and adds .fit", () => {
    expect(fileNameFor("Threshold 2x20")).toBe("threshold-2x20.fit");
  });

  it("replaces special characters with a single dash", () => {
    expect(fileNameFor("30/15 intervals")).toBe("30-15-intervals.fit");
  });

  it("replaces letters outside a-z with a dash", () => {
    expect(fileNameFor("Rønnestad 30/15")).toBe("r-nnestad-30-15.fit");
  });

  it("removes dashes at the start and end", () => {
    expect(fileNameFor("!Sprint!")).toBe("sprint.fit");
    expect(fileNameFor("  VO2max  ")).toBe("vo2max.fit");
  });

  it("falls back to workout.fit when nothing is left of the name", () => {
    expect(fileNameFor("!!!")).toBe("workout.fit");
  });
});
