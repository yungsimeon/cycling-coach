export const MS_PER_MINUTE = 60 * 1000;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function nextDay(day: string): string {
  const dayMs = new Date(day).getTime();
  const nextDayMs = dayMs + MS_PER_DAY;
  return new Date(nextDayMs).toISOString().slice(0, 10);
}

export function addDays(day: string, days: number): string {
  const dayMs = new Date(day).getTime();
  const resultMs = dayMs + MS_PER_DAY * days;
  return new Date(resultMs).toISOString().slice(0, 10);
}

export function localDay(start: Date, utcOffsetMin: number | null): string {
  const utcOffsetMs = (utcOffsetMin ?? 0) * MS_PER_MINUTE;
  return new Date(utcOffsetMs + start.getTime()).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const differenceMs = new Date(to).getTime() - new Date(from).getTime();
  return differenceMs / MS_PER_DAY;
}
