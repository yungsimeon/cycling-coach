import { createClient } from "@/lib/supabase/server";
import { toWorkout } from "@/lib/workouts/from-row";
import { fitFileName, workoutFitFile } from "@/lib/fit/workout-file";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Please log in again.", { status: 401 });

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("ftp")
    .eq("id", user.id)
    .single();
  if (profileError) {
    console.error(profileError);
    return new Response("Something went wrong. Please try again.", {
      status: 500,
    });
  }
  if (!profile || profile.ftp === null) {
    return new Response("Set your FTP in your profile first.", { status: 400 });
  }

  const { data, error } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error(error);
    return new Response("Something went wrong. Please try again.", {
      status: 500,
    });
  }
  if (!data) return new Response("Workout not found.", { status: 404 });
  const workout = toWorkout(data);
  if (workout === null)
    return new Response("Invalid workout.", { status: 404 });

  const workoutFile = workoutFitFile(workout, profile.ftp);
  const fileName = fitFileName(workout);

  return new Response(new Uint8Array(workoutFile), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
