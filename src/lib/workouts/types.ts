export type Workout = {
  name: string;
  steps: WorkoutItem[];
  focus: WorkoutFocus;
};

export type WorkoutFocus =
  | "recovery"
  | "endurance"
  | "tempo"
  | "sweet_spot"
  | "threshold"
  | "vo2max"
  | "anaerobic"
  | "sprint";

export const WORKOUT_STEP_KINDS = [
  "warmup",
  "interval",
  "recovery",
  "cooldown",
] as const;

export type WorkoutStepKind = (typeof WORKOUT_STEP_KINDS)[number];

export type WorkoutStep = {
  type: "step";
  kind: WorkoutStepKind;
  durationS: number;
  pctFtp: number; // 105 = 105 % of FTP
};

export type WorkoutRepeat = {
  type: "repeat";
  repetitions: number;
  steps: WorkoutStep[];
};

export type WorkoutItem = WorkoutStep | WorkoutRepeat;
