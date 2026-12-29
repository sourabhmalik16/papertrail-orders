import { dueDate, nextStage, possibleDuplicates, STAGE_LABELS, STAGES, type Order } from "./orders";
import { workingDaysBetween } from "./workingDays";

export const PICKS_PER_DAY = 10;

export type Pick = {
  order: Order;
  /** Our target or the customer's date, whichever comes first. */
  deadline: string;
  deadlineIsCustomers: boolean;
  daysLeft: number;
  stepsLeft: number;
  /** daysLeft - stepsLeft. Below zero means it needs to move faster than one step a day. */
  slack: number;
  action: string;
};

function suggestAction(order: Order, isDuplicate: boolean): string {
  if (isDuplicate) return "Ask the customer if this is a duplicate";
  if (order.stage === "ON_HOLD") {
    return order.holdReason ? "Chase what the hold is waiting for" : "Find out why this is on hold";
  }
  if (order.stage === "SUBMITTED") return "Chase the issuing office";
  return `Move to ${STAGE_LABELS[nextStage(order.stage)!]}`;
}

/** Open orders, least slack first. The caller takes as many as there is time for. */
export function rankOrders(orders: Order[], today: string): Pick[] {
  const duplicates = possibleDuplicates(orders);

  return orders
    .filter((order) => order.stage !== "DELIVERED")
    .map((order) => {
      const due = dueDate(order);
      const deadlineIsCustomers = order.neededBy !== null && order.neededBy < due;
      const deadline = deadlineIsCustomers ? order.neededBy! : due;
      const position = STAGES.findIndex((stage) => stage === (order.heldFrom ?? order.stage));
      const daysLeft = workingDaysBetween(today, deadline);
      const stepsLeft = STAGES.length - 1 - position;
      return {
        order,
        deadline,
        deadlineIsCustomers,
        daysLeft,
        stepsLeft,
        slack: daysLeft - stepsLeft,
        action: suggestAction(order, duplicates.has(order.reference)),
      };
    })
    .sort(
      (a, b) =>
        a.slack - b.slack ||
        a.deadline.localeCompare(b.deadline) ||
        a.order.receivedOn.localeCompare(b.order.receivedOn) ||
        a.order.reference.localeCompare(b.order.reference),
    );
}
