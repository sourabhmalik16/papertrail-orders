import { dueDate, type Order } from "./orders";
import { addWorkingDays } from "./workingDays";

const DAYS_BACK = 5;
const DAYS_AHEAD = 9;

export type RailColumn = { date: string | "earlier" | "later"; orders: Order[] };

/**
 * Open orders grouped by due date, one column for each working day around today.
 * Orders outside that window go in an "earlier" or "later" column, so none are hidden.
 */
export function dueRail(orders: Order[], today: string): RailColumn[] {
  const window = Array.from({ length: DAYS_BACK + DAYS_AHEAD + 1 }, (_, i) =>
    addWorkingDays(today, i - DAYS_BACK),
  );
  const open = orders.filter((order) => order.stage !== "DELIVERED");
  const earlier = open.filter((order) => dueDate(order) < window[0]!);
  // Skip past days until the first one with an order, so today stays in view.
  const start = window.findIndex((day) => day >= today || open.some((order) => dueDate(order) === day));
  const days = window.slice(start);
  const later = open.filter((order) => dueDate(order) > days.at(-1)!);

  return [
    ...(earlier.length ? [{ date: "earlier", orders: earlier }] : []),
    ...days.map((date) => ({ date, orders: open.filter((order) => dueDate(order) === date) })),
    ...(later.length ? [{ date: "later", orders: later }] : []),
  ];
}
