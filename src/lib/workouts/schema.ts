import { z } from "zod";
import { WORKOUT_STEP_KINDS, WORKOUT_FOCUSES } from "./types";

const stepSchema = z.object({
  type: z.literal("step"),
  kind: z.enum(WORKOUT_STEP_KINDS),
  durationS: z.int().positive(),
  pctFtp: z.number().positive().max(300),
});

const repeatSchema = z.object({
  type: z.literal("repeat"),
  repetitions: z.int().positive(),
  steps: z.array(stepSchema).min(1),
});

const itemSchema = z.discriminatedUnion("type", [stepSchema, repeatSchema]);

export const workoutStepsSchema = z.array(itemSchema).min(1);

export const workoutSchema = z.object({
  name: z.string().min(1).max(50),
  steps: workoutStepsSchema,
  focus: z.enum(WORKOUT_FOCUSES),
});
