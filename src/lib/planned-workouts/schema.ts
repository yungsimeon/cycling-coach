import { z } from "zod";
import { localDay } from "../dates";

export const planWorkoutSchema = z
  .object({
    workout_id: z.uuid(),
    day: z.iso.date(),
  })
  .refine((data) => data.day >= localDay(new Date(), null), {
    message: "Planned workout can't be in the past",
    path: ["day"],
  });

export const swapWorkoutSchema = z.object({
  id: z.uuid(),
  workout_id: z.uuid(),
});

export const deleteWorkoutSchema = z.object({
  id: z.uuid(),
});
