"use server";

import { saveRideFromFit } from "@/lib/rides/save";
import { updateRideSchema } from "@/lib/rides/schema";
import { createClient } from "@/lib/supabase/server";
import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

export type UploadRideResult =
  | { ok: true; startedAt: string }
  | { ok: false; error: string };

export type UpdateRideResult =
  | { ok: true }
  | {
      ok: false;
      fieldErrors?: { name?: string[]; description?: string[] };
      message?: string;
    }
  | undefined;

const SAVE_ERRORS: Record<"duplicate" | "invalid" | "failed", string> = {
  invalid: "This doesn't look like a valid FIT file.",
  duplicate: "This activity already exists.",
  failed: "Couldn't save your activity. Please try again.",
};

export async function uploadRide(
  formData: FormData,
): Promise<UploadRideResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) console.error(userError);
  if (!user || userError) redirect("/login");

  const file = formData.get("file");
  if (!(file instanceof File))
    return { ok: false, error: "Input is not a file." };
  if (file.size === 0) return { ok: false, error: "Please choose a FIT file." };
  const fileContent = new Uint8Array(await file.arrayBuffer());

  const result = await saveRideFromFit(supabase, user.id, fileContent);
  if (!result.ok) return { ok: false, error: SAVE_ERRORS[result.reason] };

  revalidatePath("/rides");
  return { ok: true, startedAt: result.startedAt };
}

export async function updateRide(
  prevState: UpdateRideResult,
  formData: FormData,
): Promise<UpdateRideResult> {
  const result = updateRideSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    description: formData.get("description"),
  });
  if (!result.success) {
    const fieldErrors = z.flattenError(result.error).fieldErrors;
    if (fieldErrors.id) return { message: "Activity not found", ok: false };
    return { fieldErrors: fieldErrors, ok: false };
  }
  const { id, name, description } = result.data;
  const supabase = await createClient();

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return { message: "Please log in again", ok: false };

  const { data, error } = await supabase
    .from("rides")
    .update({ name, description })
    .eq("id", id)
    .select("id");

  if (error) {
    console.error(error);
    return {
      message: "Couldn't update activity. Please try again.",
      ok: false,
    };
  }
  if (data?.length === 0)
    return {
      message: "Activity not found",
      ok: false,
    };
  refresh();
  return { ok: true };
}
