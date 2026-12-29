import type { Pick } from "./dailyPicks";

const FORMATS = {
  short: { day: "numeric", month: "short", weekday: "short" },
  long: { day: "numeric", month: "long", weekday: "long", year: "numeric" },
} as const;

/** Formats a "YYYY-MM-DD" date, for example "Mon, 11 Jan". */
export function formatDate(date: string, style: keyof typeof FORMATS = "short"): string {
  return new Intl.DateTimeFormat("en-GB", { ...FORMATS[style], timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function describeDaysLeft({ daysLeft }: Pick): string {
  if (daysLeft < 0) return `${plural(-daysLeft, "working day")} overdue`;
  if (daysLeft === 0) return "Due today";
  return `${plural(daysLeft, "working day")} left`;
}
