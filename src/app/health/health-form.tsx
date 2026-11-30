"use client";

import { startTransition, useActionState, useRef } from "react";
import { createHealthEvent, type CreateHealthEventResult } from "./actions";
import { HEALTH_EVENT_TYPES } from "@/lib/health/event-types";
import {
  buttonPrimary,
  card,
  errorText,
  input,
  label,
  successText,
} from "@/components/ui/styles";

const NOTE_MAX = 500;

// Form to add a period of illness, injury or travel.
export default function HealthForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    async (prev: CreateHealthEventResult, formData: FormData) => {
      const result = await createHealthEvent(prev, formData);
      // Saved: empty the form for the next entry. On errors the inputs are kept.
      if (result?.ok) formRef.current?.reset();
      return result;
    },
    undefined,
  );
  const fieldErrors = state?.ok === false ? state.fieldErrors : undefined;
  const message = state?.ok === false ? state.message : undefined;

  return (
    <div className={card}>
      <p className={`${label} mb-4`}>Add an entry</p>
      {/* onSubmit instead of action={...}: React resets a form after every action,
          which would wipe the inputs on a validation error. */}
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => formAction(formData));
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="type" title="Type" errors={fieldErrors?.type}>
            <select
              id="type"
              name="type"
              defaultValue="sick"
              className={input}
              aria-invalid={fieldErrors?.type ? true : undefined}
              aria-describedby={fieldErrors?.type ? "type-error" : undefined}
            >
              {HEALTH_EVENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </Field>

          <Field id="start_date" title="From" errors={fieldErrors?.start_date}>
            <input
              type="date"
              id="start_date"
              name="start_date"
              required
              className={input}
              aria-invalid={fieldErrors?.start_date ? true : undefined}
              aria-describedby={
                fieldErrors?.start_date ? "start_date-error" : undefined
              }
            />
          </Field>

          <Field
            id="end_date"
            title="To"
            hint="Leave empty if it's still ongoing."
            errors={fieldErrors?.end_date}
          >
            <input
              type="date"
              id="end_date"
              name="end_date"
              className={input}
              aria-invalid={fieldErrors?.end_date ? true : undefined}
              aria-describedby={
                fieldErrors?.end_date ? "end_date-error" : "end_date-hint"
              }
            />
          </Field>
        </div>

        <Field id="note" title="Note (optional)" errors={fieldErrors?.note}>
          <input
            id="note"
            name="note"
            maxLength={NOTE_MAX}
            placeholder="e.g. flu, knee, holiday in Spain"
            className={input}
            aria-invalid={fieldErrors?.note ? true : undefined}
            aria-describedby={fieldErrors?.note ? "note-error" : undefined}
          />
        </Field>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={pending} className={buttonPrimary}>
            {pending ? "Saving..." : "Add entry"}
          </button>
          {state?.ok && (
            <p className={successText} role="status">
              Saved.
            </p>
          )}
          {message && (
            <p className={errorText} role="alert">
              {message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

// A label, the input itself, an optional hint and the field's error messages.
function Field({
  id,
  title,
  hint,
  errors,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  errors?: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={label}>
        {title}
      </label>
      {children}
      {hint && !errors && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {errors && (
        <p id={`${id}-error`} className={errorText}>
          {errors[0]}
        </p>
      )}
    </div>
  );
}
