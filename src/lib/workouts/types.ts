export type Workout = {
  name: string;
  steps: WorkoutItem[];
  focus: WorkoutFocus;
};

// A workout as stored in the database: library workouts (user_id null) and,
// later, users' own ones. Workout itself stays pure content without an id, so
// hand-built workouts (tests, the export script) and functions like the FIT
// export or TSS don't need one. The id is only added where a workout comes
// from the database and something needs to refer to it (list keys, download
// links, planned workouts).
export type StoredWorkout = Workout & { id: string };

export type WorkoutFocus = (typeof WORKOUT_FOCUSES)[number];

// Must match the check constraint on workouts.focus.
export const WORKOUT_FOCUSES = [
  "recovery",
  "endurance",
  "tempo",
  "sweet_spot",
  "threshold",
  "vo2max",
  "anaerobic",
  "sprint",
] as const;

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
