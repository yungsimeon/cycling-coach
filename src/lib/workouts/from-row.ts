import type { Tables } from "../supabase/database.types";
import { workoutSchema } from "./schema";
import type { StoredWorkout } from "./types";

type WorkoutRow = Tables<"workouts">;

// The steps column is plain JSON and focus plain text in the database, so
// TypeScript can't know their shape. This checks a row against workoutSchema
// before the rest of the app treats it as a workout. Invalid rows return null,
// so one broken workout doesn't take down a whole list; the caller decides
// whether to log or skip it.
export function toWorkout(row: WorkoutRow): StoredWorkout | null {
  const result = workoutSchema.safeParse(row);
  if (!result.success) return null;

  // The schema only knows name, steps and focus, so Zod drops every other
  // column (id, user_id, created_at). The id is added back from the row
  // because the app needs it to refer to this workout: list keys, download
  // links and, later, planned workouts.
  return {
    id: row.id,
    name: result.data.name,
    steps: result.data.steps,
    focus: result.data.focus,
  };
}
