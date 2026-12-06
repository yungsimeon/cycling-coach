import { workoutFitFile } from "../src/lib/fit/workout-file.ts";
import type { Workout } from "../src/lib/workouts/types.ts";
import { writeFileSync } from "fs";

const ftp = 340;
const path = "exports/5x4-vo2max.fit";

const workout: Workout = {
  name: "5x4 with repeat",
  focus: "vo2max",
  steps: [
    { type: "step", kind: "warmup", durationS: 600, pctFtp: 60 },
    {
      type: "repeat",
      repetitions: 5,
      steps: [
        { type: "step", kind: "interval", durationS: 240, pctFtp: 115 },
        { type: "step", kind: "recovery", durationS: 180, pctFtp: 55 },
      ],
    },
    { type: "step", kind: "cooldown", durationS: 300, pctFtp: 50 },
  ],
};

const bytes = workoutFitFile(workout, ftp);

writeFileSync(path, bytes);
console.log(`Saved ${workout.name} to ${path} (${bytes.length} bytes)`);
