"use server";

import { createHealthEventSchema } from "@/lib/health/schema";
import { createClient } from "@/lib/supabase/server";
import { refresh } from "next/cache";
import { z } from "zod";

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
