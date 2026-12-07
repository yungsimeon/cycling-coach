import { describe, it, expect } from "vitest";
import { workoutStepsSchema } from "./schema";

// Plain objects without a TypeScript type on purpose: the schema checks data
// from the database, which has no type either. Each "rejects" test starts from
// valid data and breaks exactly one thing.

function validStep(changes = {}) {
  return {
    type: "step",
    kind: "interval",
    durationS: 60,
    pctFtp: 100,
    ...changes,
  };
}

function validRepeat(changes = {}) {
  return {
    type: "repeat",
    repetitions: 4,
    steps: [validStep(), validStep({ kind: "recovery", pctFtp: 50 })],
    ...changes,
  };
}

function isValid(items: unknown): boolean {
  return workoutStepsSchema.safeParse(items).success;
}

describe("workoutStepsSchema", () => {
  it("accepts a mix of steps and repeat blocks", () => {
    expect(
      isValid([
        validStep({ kind: "warmup" }),
        validRepeat(),
        validStep({ kind: "cooldown" }),
      ]),
    ).toBe(true);
  });

  it("rejects an empty list", () => {
    expect(isValid([])).toBe(false);
  });

  it("rejects an empty repeat block", () => {
    expect(isValid([validRepeat({ steps: [] })])).toBe(false);
  });

  it("rejects a repeat block inside a repeat block", () => {
    expect(isValid([validRepeat({ steps: [validRepeat()] })])).toBe(false);
  });

  it("rejects a step without type (the format before repeats)", () => {
    expect(isValid([{ kind: "warmup", durationS: 600, pctFtp: 60 }])).toBe(
      false,
    );
  });

  it("rejects a step without type inside a repeat block", () => {
    const stepWithoutType = { kind: "interval", durationS: 60, pctFtp: 100 };
    expect(isValid([validRepeat({ steps: [stepWithoutType] })])).toBe(false);
  });

  it("rejects a repeat block without type", () => {
    const repeatWithoutType = { repetitions: 4, steps: [validStep()] };
    expect(isValid([repeatWithoutType])).toBe(false);
  });

  it("rejects an unknown step kind", () => {
    expect(isValid([validStep({ kind: "intervall" })])).toBe(false);
  });

  it("rejects a negative duration", () => {
    expect(isValid([validStep({ durationS: -5 })])).toBe(false);
  });

  it("rejects a duration that isn't a whole number of seconds", () => {
    expect(isValid([validStep({ durationS: 12.5 })])).toBe(false);
  });

  it("rejects a power target above 300 % of FTP", () => {
    expect(isValid([validStep({ pctFtp: 1050 })])).toBe(false);
  });

  it("rejects a repeat block with 0 repetitions", () => {
    expect(isValid([validRepeat({ repetitions: 0 })])).toBe(false);
  });
});
