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

export type WorkoutStepKind = "warmup" | "interval" | "recovery" | "cooldown";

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
