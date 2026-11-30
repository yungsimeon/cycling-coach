// Display labels for the health event types. The allowed values themselves are
// enforced by the schema (schema.ts) and the database check.
export const HEALTH_EVENT_TYPES = [
  { value: "sick", label: "Sick" },
  { value: "injured", label: "Injured" },
  { value: "travel", label: "Travel" },
] as const;

export function healthEventLabel(type: string): string {
  return HEALTH_EVENT_TYPES.find((t) => t.value === type)?.label ?? type;
}
