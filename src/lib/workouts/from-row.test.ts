import { describe, it, expect } from "vitest";
import { toWorkout } from "./from-row";
import { Tables } from "../supabase/database.types";

function validRow(
  changes: Partial<Tables<"workouts">> = {},
): Tables<"workouts"> {
  return {
    id: "6f1c2a3e-1d4b-4c8a-9f3e-2b7d5a1c9e04",
    user_id: null,
    name: "Test workout",
    focus: "vo2max",
    steps: [
      { type: "step", kind: "warmup", durationS: 600, pctFtp: 60 },
      {
        type: "repeat",
        repetitions: 3,
        steps: [
          { type: "step", kind: "interval", durationS: 180, pctFtp: 115 },
          { type: "step", kind: "recovery", durationS: 180, pctFtp: 55 },
        ],
      },
      { type: "step", kind: "cooldown", durationS: 300, pctFtp: 50 },
    ],
    created_at: "2026-12-08T10:00:00Z",
    ...changes,
  };
}

describe("toWorkout", () => {
  it("for a valid DB workout row, returns the workout with its id", () => {
    const row = validRow();
    expect(toWorkout(row)).toEqual({
      id: row.id,
      name: row.name,
      focus: row.focus,
      steps: row.steps,
    });
  });

  it("for invalid steps (e.g. missing field type) returns null", () => {
    const row = validRow({
      steps: [{ kind: "warmup", durationS: 600, pctFtp: 60 }],
    });
    expect(toWorkout(row)).toBeNull();
  });
});

it("for unkown values e.g. focus: 'climbing' returns null", () => {
  const row = validRow({ focus: "climbing" }); // not in our const WORKOUT_FOCUSES
  expect(toWorkout(row)).toBeNull();
});

it("for empty name, returns null", () => {
  const row = validRow({ name: "" });
  expect(toWorkout(row)).toBeNull();
});
