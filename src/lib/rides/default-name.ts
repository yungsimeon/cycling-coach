import { MS_PER_MINUTE } from "../dates";
import { isRun } from "../metrics/sport";

export function defaultActivityName(
  sport: string,
  start: Date,
  utcOffsetMin: number | null,
): string {
  const sportWord = isRun(sport) ? "Run" : "Ride";
  const utcOffsetMs = (utcOffsetMin ?? 0) * MS_PER_MINUTE;
  const hourString = new Date(utcOffsetMs + start.getTime())
    .toISOString()
    .slice(11, 13);
  const hour = parseInt(hourString);
  if (hour >= 5 && hour < 11) return `Morning ${sportWord}`;
  if (hour >= 11 && hour < 14) return `Lunch ${sportWord}`;
  if (hour >= 14 && hour < 18) return `Afternoon ${sportWord}`;
  if (hour >= 18 && hour < 22) return `Evening ${sportWord}`;
  return `Night ${sportWord}`;
}
