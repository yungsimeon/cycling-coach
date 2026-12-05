"use client";

import { useActionState, useState } from "react";
import { endHealthEvent } from "./actions";

// "End" for one ongoing health log entry. The first click only reveals the
// date field (pre-filled with today), so the list stays calm; the second one
// sends the form. `today` comes from the server, so browser and server agree.
export default function EndEventForm({
  id,
  today,
}: {
  id: string;
  today: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    endHealthEvent,
    undefined,
  );

  const errorText =
    state?.ok === false
      ? (state.fieldErrors?.end_date?.[0] ?? state.message)
      : undefined;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full px-2 py-1 text-xs text-muted hover:bg-surface-hover hover:text-fg"
      >
        End
      </button>
    );
  }

  // On success the action refreshes the page; the entry is no longer ongoing,
  // so this form disappears and the date range shows instead.
  return (
    <form
      action={formAction}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`end-date-${id}`} className="text-xs text-fg">
        Ended on
      </label>
      <input
        type="date"
        required
        name="end_date"
        id={`end-date-${id}`}
        max={today}
        defaultValue={today}
        aria-invalid={errorText ? true : undefined}
        aria-describedby={errorText ? `end-date-error-${id}` : undefined}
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
          id={`end-date-error-${id}`}
          role="alert"
          className="basis-full text-right text-xs text-danger"
        >
          {errorText}
        </p>
      )}
    </form>
  );
}
