import { z } from "zod";

export const wahooTokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive(),
});

export const wahooUserIdSchema = z.object({
  id: z.number().int().positive(),
});

export const wahooWorkoutsSchema = z.object({
  workouts: z.array(
    z.object({
      id: z.number().int().positive(),
      starts: z.iso.datetime({ offset: true }),
      workout_summary: z
        .object({
          file: z
            .object({
              url: z.url(),
            })
            .nullish(),
        })
        .nullish(),
    }),
  ),
});
