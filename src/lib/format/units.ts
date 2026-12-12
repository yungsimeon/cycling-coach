import { isRun } from "../metrics/sport";

const LOCALE = "de-DE";
const TIME_ZONE = "Europe/Berlin";

export function formatDistance(meters: number | null): string {
  if (meters === null) return "–";
  return (
    (meters / 1000).toLocaleString(LOCALE, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " km"
  );
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `${hours}:${minutes.toString().padStart(2, "0")} h`;
}

// Short durations for workout steps: "30 s", "4 min", "2:30 min". Steps of an
// hour or more use the same "1:10 h" style as formatDuration.
export function formatStepDuration(seconds: number): string {
  if (seconds >= 3600) return formatDuration(seconds);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (rest === 0) return `${minutes} min`;
  return `${minutes}:${rest.toString().padStart(2, "0")} min`;
}

export function formatSpeed(kmh: number | null): string {
  if (kmh === null) return "–";
  return `${kmh.toLocaleString(LOCALE, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} km/h`;
}

export function formatPace(kmh: number | null): string {
  if (kmh === null || kmh <= 0) return "–";
  return formatPaceSeconds(3600 / kmh);
}

export function formatPaceSeconds(secondsPerKm: number | null): string {
  if (secondsPerKm === null || secondsPerKm <= 0) return "–";
  const totalSeconds = Math.round(secondsPerKm);
  const min = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${min}:${String(seconds).padStart(2, "0")} min/km`;
}

export function formatActivitySpeed(kmh: number | null, sport: string): string {
  return isRun(sport) ? formatPace(kmh) : formatSpeed(kmh);
}

export function formatElevation(meters: number | null): string {
  if (meters === null) return "–";
  return meters.toLocaleString(LOCALE) + " m";
}

export function formatTss(tss: number): string {
  return Math.round(tss).toString();
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString(LOCALE, { timeZone: TIME_ZONE });
}

// "+16", "-2", "0" (for form/TSB, where the sign is the point)
export function formatSigned(value: number): string {
  const rounded = Math.round(value);
  return rounded > 0 ? `+${rounded}` : rounded.toString();
}

// For local day strings ("YYYY-MM-DD"). They parse as UTC midnight, so format in UTC
// to keep the same day. short: "4.10.", long: "4.10.2026"
// "Sat", "Sun", … for a "YYYY-MM-DD" day, read in UTC like formatDay.
// English names to match the app's text; LOCALE only sets number formats.
export function formatWeekday(day: string): string {
  return new Date(day).toLocaleDateString("en-GB", {
    weekday: "short",
    timeZone: "UTC",
  });
}

export function formatDay(
  day: string,
  style: "short" | "long" = "long",
): string {
  return new Date(day).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "numeric",
    year: style === "long" ? "numeric" : undefined,
    timeZone: "UTC",
  });
}
