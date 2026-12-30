import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../supabase/database.types";
import { parseFit } from "../fit/parse";
import type { Ride } from "../fit/types";
import { isRun, withoutPower } from "../metrics/sport";
import { thresholdHr } from "../metrics/heart-rate";
import { calculateRideMetrics } from "../metrics/ride-metrics";
import { rideRoute } from "./route";

const UNIQUE_VIOLATION = "23505"; // Postgres error code: unique constraint violated

export type SaveRideResult =
  | { ok: true; startedAt: string }
  | { ok: false; reason: "duplicate" | "invalid" | "failed" };

export async function saveRideFromFit(
  supabase: SupabaseClient<Database>,
  userId: string,
  bytes: Uint8Array<ArrayBuffer>,
): Promise<SaveRideResult> {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("ftp, lthr, max_hr, run_lthr")
    .eq("id", userId)
    .single();
  if (profileError) {
    console.error(profileError);
    return { ok: false, reason: "failed" };
  }
  const ftp = profile.ftp;
  const lthr = profile.lthr;
  const maxHr = profile.max_hr;
  const runLthr = profile.run_lthr;

  let ride: Ride;

  try {
    ride = parseFit(bytes);
  } catch (error) {
    console.error(error);
    return { ok: false, reason: "invalid" };
  }

  const run = isRun(ride.sport);
  const metricsRide = run ? withoutPower(ride) : ride;
  const metricsFtp = run ? null : ftp;
  const threshold = run
    ? thresholdHr(runLthr, maxHr)
    : thresholdHr(lthr, maxHr);

  const rideMetrics = calculateRideMetrics(
    metricsRide,
    metricsFtp,
    threshold?.bpm ?? null,
  );

  const path = `${userId}/${crypto.randomUUID()}.fit`;
  const { error: uploadError } = await supabase.storage
    .from("fit-files")
    .upload(path, bytes, { contentType: "application/octet-stream" });
  if (uploadError) {
    console.error(uploadError);
    return { ok: false, reason: "failed" };
  }

  const { error: insertError } = await supabase.from("rides").insert({
    user_id: userId,
    started_at: ride.start.toISOString(),
    sport: ride.sport,
    moving_time_s: Math.round(ride.movingTimeS),
    total_time_s: Math.round(ride.totalTimeS),
    distance_m: roundOrNull(ride.distanceM),
    elevation_gain_m: ride.elevationGainM,
    avg_power: roundOrNull(rideMetrics.avgPower),
    normalized_power: roundOrNull(rideMetrics.normalizedPower),
    ftp: metricsFtp,
    lthr: threshold?.bpm ?? null,
    lthr_estimated: threshold?.estimated ?? null,
    avg_hr: rideMetrics.avgHr,
    peak_hr: rideMetrics.peakHr,
    peak_power: rideMetrics.peakPower,
    peak_speed_mps: rideMetrics.peakSpeedMps,
    fastest_km_s: roundOrNull(rideMetrics.fastestKmS),
    avg_cadence: rideMetrics.avgCadence,
    intensity_factor: rideMetrics.intensityFactor,
    tss: rideMetrics.tss,
    hr_tss: rideMetrics.hrTss,
    time_in_zones: rideMetrics.timeInPowerZones,
    time_in_hr_zones: rideMetrics.timeInHrZones,
    fit_file_path: path,
    utc_offset_min: ride.utcOffsetMin,
    route: rideRoute(ride.samples),
  });
  if (insertError) {
    console.error(insertError);
    const { error: removeError } = await supabase.storage
      .from("fit-files")
      .remove([path]);
    if (removeError) {
      console.error("Couldn't remove orphaned file", path, removeError);
    }
    if (insertError.code === UNIQUE_VIOLATION)
      return { ok: false, reason: "duplicate" };
    return {
      ok: false,
      reason: "failed",
    };
  }

  return {
    ok: true,
    startedAt: ride.start.toISOString(),
  };
}

function roundOrNull(value: number | null): number | null {
  if (value === null) return null;
  return Math.round(value);
}
