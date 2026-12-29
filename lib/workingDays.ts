// Dates are "YYYY-MM-DD" strings, which also sort and compare correctly.
// All arithmetic is in UTC so the server's timezone can't shift a date.

const DAY_MS = 24 * 60 * 60 * 1000;

const toMs = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toMs(value);
  return !Number.isNaN(ms) && toIso(ms) === value;
}

export function isWorkingDay(date: string): boolean {
  const day = new Date(toMs(date)).getUTCDay();
  return day !== 0 && day !== 6;
}

/** The nth working day after `date`, or before it if `count` is negative. `date` itself never counts. */
export function addWorkingDays(date: string, count: number): string {
  const step = count < 0 ? -DAY_MS : DAY_MS;
  let ms = toMs(date);
  for (let added = 0; added < Math.abs(count); ) {
    ms += step;
    if (isWorkingDay(toIso(ms))) added++;
  }
  return toIso(ms);
}

/** Working days from one date to another; negative if `to` is in the past. */
export function workingDaysBetween(from: string, to: string): number {
  if (to < from) return -workingDaysBetween(to, from) || 0;
  let count = 0;
  for (let ms = toMs(from) + DAY_MS; ms <= toMs(to); ms += DAY_MS) {
    if (isWorkingDay(toIso(ms))) count++;
  }
  return count;
}
