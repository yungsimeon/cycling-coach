export type Workout = {
  name: string;
  steps: WorkoutStep[];
};

export type WorkoutStepKind = "warmup" | "interval" | "recovery" | "cooldown";

export type WorkoutStep = {
  kind: WorkoutStepKind;
  durationS: number;
  pctFtp: number; // 105 = 105 % of FTP
};
