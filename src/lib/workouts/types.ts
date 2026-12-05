export type Workout = {
  name: string;
  steps: WorkoutStep[];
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

export type WorkoutStepKind = "warmup" | "interval" | "recovery" | "cooldown";

export type WorkoutStep = {
  kind: WorkoutStepKind;
  durationS: number;
  pctFtp: number; // 105 = 105 % of FTP
};
