"use client";

import { useActionState, useState } from "react";
import {
  swapPlannedWorkout,
  type SwapPlannedWorkout,
} from "@/app/workouts/actions";
import { WorkoutProfile } from "@/app/workouts/workout-card";
import { buttonSecondary } from "@/components/ui/styles";
import type { StoredWorkout } from "@/lib/workouts/types";

export type SwapSuggestion = {
  workout: StoredWorkout;
  // "1:05 h · 62 TSS", formatted on the server so both sides agree.
  summary: string;
};

// "Swap" on today's workout. The first click reveals a few similar workouts
// (picked on the server with similarWorkouts); choosing one replaces today's
// workout. Lives inside the card's button row: the button sits next to the
// others, the list wraps onto its own full-width line below them.
export default function SwapWorkout({
  plannedId,
  suggestions,
  ftp,
}: {
  plannedId: string;
  suggestions: SwapSuggestion[];
  ftp: number | null;
}) {
  const [open, setOpen] = useState(false);
  // Wraps the server action so the list can close itself after a swap; the
  // refreshed page then shows the new workout in the card.
  const [state, formAction, pending] = useActionState(
    async (prevState: SwapPlannedWorkout, formData: FormData) => {
      const result = await swapPlannedWorkout(prevState, formData);
      if (result?.ok) setOpen(false);
      return result;
    },
    undefined,
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-expanded={open}
        className={buttonSecondary}
      >
        {open ? "Keep this workout" : "Swap"}
      </button>
      {open && (
        <div className="order-last mt-2 flex basis-full flex-col gap-2">
          <p className="text-xs text-muted">
            {suggestions.length > 0
              ? "Similar workouts: same focus, close in duration."
              : "No similar workouts in the library yet."}
          </p>
          {suggestions.map(({ workout, summary }) => (
            <form
              key={workout.id}
              action={formAction}
              className="flex flex-col gap-3 rounded-row border border-line-subtle bg-canvas/40 p-3"
            >
              <input type="hidden" name="id" value={plannedId} />
              <input type="hidden" name="workout_id" value={workout.id} />
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {workout.name}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-muted">
                    {summary}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-full border border-line-strong px-3 py-1 text-xs font-medium text-fg hover:bg-surface-hover disabled:opacity-50"
                >
                  {pending ? "Swapping..." : "Choose"}
                </button>
              </div>
              <WorkoutProfile items={workout.steps} ftp={ftp} />
            </form>
          ))}
          {state?.ok === false && (
            <p role="alert" className="text-xs text-danger">
              {state.message}
            </p>
          )}
        </div>
      )}
    </>
  );
}
