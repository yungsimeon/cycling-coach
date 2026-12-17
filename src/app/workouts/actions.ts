"use server";

import { createClient } from "@/lib/supabase/server";
import {
  planWorkoutSchema,
  swapWorkoutSchema,
  deleteWorkoutSchema,
} from "@/lib/planned-workouts/schema";
import { z } from "zod";
import { refresh } from "next/cache";

const UNIQUE_VIOLATION = "23505";

export type CreatePlannedWorkout =
  | { ok: true }
  | {
      ok: false;
      conflict?: boolean;
      fieldErrors?: { day?: string[] };
      message?: string;
    }
  | undefined;

export type SwapPlannedWorkout =
  | { ok: true }
  | { ok: false; message?: string }
  | undefined;

export type DeletePlannedWorkout =
  | { ok: true }
  | { ok: false; message?: string }
  | undefined;

export async function createPlannedWorkout(
  prevState: CreatePlannedWorkout,
  formData: FormData,
): Promise<CreatePlannedWorkout> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "Please log in again.", ok: false };

  const result = planWorkoutSchema.safeParse({
    workout_id: formData.get("workout_id"),
    day: formData.get("day"),
  });

  const replace = formData.get("replace") === "true";

  if (!result.success) {
    const fieldErrors = z.flattenError(result.error).fieldErrors;
    return { fieldErrors: fieldErrors, ok: false };
  }

  const { workout_id, day } = result.data;

  if (replace) {
    const { error: upsertError } = await supabase
      .from("planned_workouts")
      .upsert(
        {
          user_id: user.id,
          day,
          workout_id,
          source: "user",
        },
        { onConflict: "user_id,day" },
      );
    if (upsertError) {
      console.error(upsertError);
      return { message: "Couldn't create planned workout", ok: false };
    }
  } else {
    const { error: insertError } = await supabase
      .from("planned_workouts")
      .insert({
        user_id: user.id,
        day,
        workout_id,
        source: "user",
      });
    if (insertError) {
      if (insertError.code === UNIQUE_VIOLATION)
        return {
          message: "You already have a workout planned on that day.",
          conflict: true,
          ok: false,
        };
      console.error(insertError);
      return { message: "Couldn't create planned workout", ok: false };
    }
  }
  refresh();
  return { ok: true };
}

export async function swapPlannedWorkout(
  prevState: SwapPlannedWorkout,
  formData: FormData,
): Promise<SwapPlannedWorkout> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "Please log in again.", ok: false };

  const result = swapWorkoutSchema.safeParse({
    id: formData.get("id"),
    workout_id: formData.get("workout_id"),
  });

  if (!result.success || result.error)
    return { message: "Couldn't parse workout.", ok: false };

  const { id, workout_id } = result.data;

  const { data, error } = await supabase
    .from("planned_workouts")
    .update({ workout_id, source: "user" })
    .eq("id", id)
    .select("id");

  if (error) {
    console.error(error);
    return { message: "Couldn't update planned workout.", ok: false };
  }

  if (data.length === 0)
    return { message: "This planned workout no longer exists.", ok: false };

  refresh();
  return { ok: true };
}

export async function deletePlannedWorkout(
  prevState: DeletePlannedWorkout,
  formData: FormData,
): Promise<DeletePlannedWorkout> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Please log in again." };

  const result = deleteWorkoutSchema.safeParse({
    id: formData.get("id"),
  });

  if (!result.success || result.error)
    return { ok: false, message: "Couldn't parse workout." };

  const { id } = result.data;

  const { data, error } = await supabase
    .from("planned_workouts")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error(error);
    return {
      ok: false,
      message: "Couldn't delete planned workout. Please try again.",
    };
  }
  if (data.length === 0)
    return { ok: false, message: "Couldn't find planned workout." };

  refresh();
  return { ok: true };
}
