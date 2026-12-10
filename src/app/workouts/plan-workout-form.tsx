"use client";

import { useActionState, useState } from "react";
import { createPlannedWorkout, type CreatePlannedWorkout } from "./actions";
import { buttonSecondary } from "@/components/ui/styles";

// "Plan" for one workout. The first click only reveals the date field
// (pre-filled with today), so the card stays calm; the second one sends the
// form. `today` comes from the server, so browser and server agree on it.
export default function PlanWorkoutForm({
  workoutId,
  today,
}: {
  workoutId: string;
  today: string;
}) {
  const [open, setOpen] = useState(false);
  // Wraps the server action so the form can close itself after a successful
  // save; the confirmation then shows next to the "Plan" button.
  const [state, formAction, pending] = useActionState(
    async (prevState: CreatePlannedWorkout, formData: FormData) => {
      const result = await createPlannedWorkout(prevState, formData);
      if (result?.ok) setOpen(false);
      return result;
    },
    undefined,
  );

  const errorText =
    state?.ok === false
      ? (state.fieldErrors?.day?.[0] ?? state.message)
      : undefined;

  if (!open) {
    return (
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`${buttonSecondary} py-1.5`}
        >
          Plan
        </button>
        {state?.ok && (
          <p role="status" className="text-xs text-accent">
            Added to your plan.
          </p>
        )}
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="workout_id" value={workoutId} />
      <label htmlFor={`plan-day-${workoutId}`} className="text-xs text-fg">
        Ride on
      </label>
      <input
        type="date"
        required
        name="day"
        id={`plan-day-${workoutId}`}
        min={today}
        defaultValue={today}
        aria-invalid={errorText ? true : undefined}
        aria-describedby={errorText ? `plan-error-${workoutId}` : undefined}
        className="rounded-md border border-line bg-surface px-2 py-1 text-xs tabular-nums text-fg"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-line-strong px-2.5 py-1 text-xs font-medium text-fg hover:bg-surface-hover disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        disabled={pending}
        className="rounded-full px-2.5 py-1 text-xs text-muted hover:bg-surface-hover hover:text-fg disabled:opacity-50"
      >
        Cancel
      </button>
      {errorText && (
        <p
          id={`plan-error-${workoutId}`}
          role="alert"
          className="basis-full text-xs text-danger"
        >
          {errorText}
        </p>
      )}
    </form>
  );
}
