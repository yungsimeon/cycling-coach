"use client";

import { useActionState, useState } from "react";
import { deletePlannedWorkout } from "@/app/workouts/actions";

// "Remove" for a planned workout. Removing can't be undone, so the first
// click only asks; the second one sends the form. On success the page
// refreshes and the card shows the day as empty.
export default function DeletePlannedWorkout({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    deletePlannedWorkout,
    undefined,
  );

  const message = state?.ok === false ? state.message : undefined;

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-full px-3 py-2 text-sm text-muted hover:bg-surface-hover hover:text-fg"
      >
        Remove
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <span className="text-sm text-fg">Remove from your plan?</span>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-danger/60 px-3 py-1.5 text-sm font-medium text-danger hover:bg-danger/10 disabled:opacity-50"
      >
        {pending ? "Removing..." : "Remove"}
      </button>
      {/* type="button": inside a form, a button would otherwise submit it. */}
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface-hover hover:text-fg disabled:opacity-50"
      >
        Cancel
      </button>
      {message && (
        <p role="alert" className="basis-full text-xs text-danger">
          {message}
        </p>
      )}
    </form>
  );
}
