"use server";

import {
  createHealthEventSchema,
  deleteHealthEventSchema,
  endHealthEventSchema,
} from "@/lib/health/schema";
import { localDay } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { refresh } from "next/cache";
import { z } from "zod";

const CHECK_VIOLATION = "23514";

export type CreateHealthEventResult =
  | { ok: true }
  | {
      ok: false;
      fieldErrors?: {
        type?: string[];
        start_date?: string[];
        end_date?: string[];
        note?: string[];
      };
      message?: string;
    }
  | undefined;

export type DeleteHealthEventResult =
  | { ok: true }
  | { ok: false; message: string }
  | undefined;

export type EndHealthEventResult =
  | { ok: true }
  | { ok: false; fieldErrors?: { end_date?: string[] }; message?: string }
  | undefined;

export async function createHealthEvent(
  prevState: CreateHealthEventResult,
  formData: FormData,
): Promise<CreateHealthEventResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "Please log in again.", ok: false };

  const result = createHealthEventSchema.safeParse({
    type: formData.get("type"),
    start_date: formData.get("start_date"),
    end_date: formData.get("end_date"),
    note: formData.get("note"),
  });
  if (!result.success) {
    const fieldErrors = z.flattenError(result.error).fieldErrors;
    return { fieldErrors: fieldErrors, ok: false };
  }

  const { type, start_date, end_date, note } = result.data;

  const { error: insertError } = await supabase.from("health_events").insert({
    user_id: user.id,
    type,
    start_date,
    end_date,
    note,
  });
  if (insertError) {
    console.error(insertError);
    return { message: "Couldn't save health event", ok: false };
  }
  refresh();
  return { ok: true };
}

export async function deleteHealthEvent(
  prevState: DeleteHealthEventResult,
  formData: FormData,
): Promise<DeleteHealthEventResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Please log in again." };

  const result = deleteHealthEventSchema.safeParse({
    id: formData.get("id"),
  });
  if (!result.success)
    return { ok: false, message: "Couldn't find health event." };
  const healthId = result.data.id;

  const { data, error } = await supabase
    .from("health_events")
    .delete()
    .eq("id", healthId)
    .select("id");

  if (error) {
    console.error(error);
    return {
      ok: false,
      message: "Couldn't delete health event. Please try again.",
    };
  }
  if (data.length === 0) {
    return {
      ok: false,
      message: "Couldn't find health event.",
    };
  }
  refresh();
  return { ok: true };
}

export async function endHealthEvent(
  prevState: EndHealthEventResult,
  formData: FormData,
): Promise<EndHealthEventResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Please log in again." };

  const result = endHealthEventSchema.safeParse({
    id: formData.get("id"),
    end_date: formData.get("end_date"),
  });

  if (!result.success) {
    const fieldErrors = z.flattenError(result.error).fieldErrors;
    return { fieldErrors: fieldErrors, ok: false };
  }

  const { id, end_date } = result.data;
  const today = localDay(new Date(), null);
  if (end_date > today)
    return {
      ok: false,
      fieldErrors: { end_date: ["End date can't be in the future."] },
    };

  const { data, error: updateError } = await supabase
    .from("health_events")
    .update({
      end_date,
    })
    .eq("id", id)
    .select("id");

  if (updateError) {
    if (updateError.code === CHECK_VIOLATION)
      return {
        ok: false,
        fieldErrors: {
          end_date: ["End date can't be before the start date."],
        },
      };
    console.error(updateError);

    return {
      ok: false,
      message: "Couldn't update health event. Please try again.",
    };
  }
  if (data.length === 0) {
    return {
      ok: false,
      message: "Couldn't find health event",
    };
  }
  refresh();
  return { ok: true };
}
