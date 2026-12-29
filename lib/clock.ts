/** The date the whole app treats as today. Change it here and nowhere else. */
export const TODAY = "2027-01-11";

/** Timestamp for the history: the pretend date with the real time of day. */
export function now(): Date {
  const [year, month, day] = TODAY.split("-").map(Number) as [number, number, number];
  const time = new Date();
  time.setFullYear(year, month - 1, day);
  return time;
}
