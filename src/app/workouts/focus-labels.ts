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
