import { workoutFitFile } from "../src/lib/fit/workout-file.ts";
import type { Workout } from "../src/lib/workouts/types.ts";
import { writeFileSync } from "fs";

const ftp = 340;
const path = "exports/4x4-vo2max.fit";

const workout: Workout = {
  name: "4x4 VO2max",
  focus: "vo2max",
  steps: [
    { kind: "warmup", durationS: 600, pctFtp: 60 },
    { kind: "interval", durationS: 240, pctFtp: 110 },
    { kind: "recovery", durationS: 180, pctFtp: 50 },
    { kind: "interval", durationS: 240, pctFtp: 110 },
    { kind: "recovery", durationS: 180, pctFtp: 50 },
    { kind: "interval", durationS: 240, pctFtp: 110 },
    { kind: "recovery", durationS: 180, pctFtp: 50 },
    { kind: "interval", durationS: 240, pctFtp: 110 },
    { kind: "cooldown", durationS: 300, pctFtp: 60 },
  ],
};

const bytes = workoutFitFile(workout, ftp);

writeFileSync(path, bytes);
console.log(`Saved ${workout.name} to ${path} (${bytes.length} bytes)`);
