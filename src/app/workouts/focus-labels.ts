import type { WorkoutFocus } from "@/lib/workouts/types";

// Display names for each focus, shared by the workouts page and the dashboard.
export const FOCUS_LABELS: Record<WorkoutFocus, string> = {
  recovery: "Recovery",
  endurance: "Endurance",
  tempo: "Tempo",
  sweet_spot: "Sweet spot",
  threshold: "Threshold",
  vo2max: "VO2max",
  anaerobic: "Anaerobic",
  sprint: "Sprint",
};

// The power zone each focus mostly trains in, for its colour (ZONE_BG).
// Sweet spot (88-93 % FTP) sits mostly in Z3, like its intervals' profile.
export const FOCUS_ZONES: Record<WorkoutFocus, number> = {
  recovery: 1,
  endurance: 2,
  tempo: 3,
  sweet_spot: 3,
  threshold: 4,
  vo2max: 5,
  anaerobic: 6,
  sprint: 7,
};
