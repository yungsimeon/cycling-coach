"use client";

import { useActionState, useState } from "react";
import { deleteHealthEvent } from "./actions";

// "Delete" for one health log entry. Deleting can't be undone, so the first
// click only asks for confirmation; the second one sends the form.
export default function DeleteHealthEventButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    deleteHealthEvent,
    undefined,
  );
  const message = state?.ok === false ? state.message : undefined;

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-full px-2 py-1 text-xs text-muted hover:bg-surface-hover hover:text-danger"
      >
        Delete
      </button>
    );
  }

  // On success the action refreshes the page and this entry (with this button) disappears.
  return (
    <form
      action={formAction}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <input type="hidden" name="id" value={id} />
      <span className="text-xs text-fg">Delete this entry?</span>
      <button
        type="submit"
        disabled={pending}
        className="rounded-full border border-danger/40 px-2.5 py-1 text-xs font-medium text-danger hover:bg-danger/10 disabled:opacity-50"
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        // Focus the safe choice, so pressing Enter by accident doesn't delete.
        autoFocus
        className="rounded-full px-2.5 py-1 text-xs text-muted hover:bg-surface-hover hover:text-fg disabled:opacity-50"
      >
        Cancel
      </button>
      {message && (
        <p role="alert" className="basis-full text-right text-xs text-danger">
          {message}
        </p>
      )}
    </form>
  );
}
