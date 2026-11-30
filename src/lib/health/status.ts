import { daysBetween } from "../dates";

export type HealthEvent = {
  type: string;
  start_date: string;
  end_date: string | null;
};

export type HealthStatusId = "resting" | "returning" | "travelling";

export type HealthStatus = {
  id: HealthStatusId;
  event: HealthEvent;
};

export const HEALTH_STATUSES: Record<
  HealthStatusId,
  { label: string; meaning: string }
> = {
  resting: {
    label: "Rest and recover",
    meaning:
      "Your form numbers don't apply while you're sick or injured. Training now can make it worse.",
  },
  returning: {
    label: "Ease back in",
    meaning:
      "Start with a few easy rides. You'll feel weaker than your numbers suggest.",
  },
  travelling: {
    label: "Travelling",
    meaning: "Training may be irregular while you're away, and that's fine.",
  },
};

const RETURN_DAYS = 7; // rule of thumb

export function activeHealthEvent(
  events: HealthEvent[],
  day: string,
): HealthEvent | null {
  for (const event of events) {
    if (event.end_date === null) {
      if (day >= event.start_date) return event;
    } else {
      if (day >= event.start_date && day <= event.end_date) return event;
    }
  }
  return null;
}

export function healthStatus(
  events: HealthEvent[],
  today: string,
): HealthStatus | null {
  const sicknessOrInjury = events.filter(
    (event) => event.type === "sick" || event.type === "injured",
  );
  const activeSickOrInjured = activeHealthEvent(sicknessOrInjury, today);
  if (activeSickOrInjured) return { id: "resting", event: activeSickOrInjured };

  for (const event of sicknessOrInjury) {
    if (!event.end_date) continue;
    if (
      daysBetween(event.end_date, today) <= RETURN_DAYS &&
      daysBetween(event.end_date, today) >= 1
    )
      return { id: "returning", event: event };
  }

  const travelling = events.filter((event) => event.type === "travel");
  const activeTravel = activeHealthEvent(travelling, today);
  if (activeTravel) {
    return { id: "travelling", event: activeTravel };
  } else {
    return null;
  }
}
