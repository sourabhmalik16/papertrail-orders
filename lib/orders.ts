import type { Order } from "./generated/prisma/client";
import type { Service, Stage } from "./generated/prisma/enums";
import { addWorkingDays } from "./workingDays";

export type { Order, Service, Stage };

/** The five stages in order. ON_HOLD is a pause, not a step. */
export const STAGES = ["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"] as const;

export const STAGE_LABELS: Record<Stage, string> = {
  RECEIVED: "Received",
  DOCS_CHECKED: "Documents checked",
  SUBMITTED: "Submitted",
  ISSUED: "Issued",
  DELIVERED: "Delivered",
  ON_HOLD: "On hold",
};

export const SERVICES: Record<Service, { label: string; targetDays: number }> = {
  POLICE_CERT: { label: "Police certificate", targetDays: 10 },
  APOSTILLE: { label: "Apostille", targetDays: 7 },
  FINGERPRINT: { label: "Fingerprinting", targetDays: 3 },
};

const AT_RISK_WORKING_DAYS = 2;

export type Timing = "LATE" | "AT_RISK" | "ON_TRACK" | "DONE";

export const TIMING_LABELS: Record<Timing, string> = {
  LATE: "Late",
  AT_RISK: "At risk",
  ON_TRACK: "On track",
  DONE: "Delivered",
};

export function dueDate(order: Pick<Order, "receivedOn" | "service">): string {
  return addWorkingDays(order.receivedOn, SERVICES[order.service].targetDays);
}

export function timing(
  order: Pick<Order, "receivedOn" | "service" | "stage">,
  today: string,
): Timing {
  if (order.stage === "DELIVERED") return "DONE";
  const due = dueDate(order);
  if (due < today) return "LATE";
  if (due <= addWorkingDays(today, AT_RISK_WORKING_DAYS)) return "AT_RISK";
  return "ON_TRACK";
}

/** True when meeting our own target would still miss the customer's date. */
export function neededBeforeDue(order: Order): boolean {
  return order.stage !== "DELIVERED" && order.neededBy !== null && order.neededBy < dueDate(order);
}

export function nextStage(stage: Stage): Stage | null {
  const index = STAGES.findIndex((s) => s === stage);
  return index === -1 ? null : (STAGES[index + 1] ?? null);
}

/** References of open orders matching another open one on customer, service and received date. */
export function possibleDuplicates(orders: Order[]): Set<string> {
  const groups = Map.groupBy(
    orders.filter((o) => o.stage !== "DELIVERED"),
    (o) => [o.email, o.service, o.receivedOn].join("|"),
  );
  return new Set(
    [...groups.values()].filter((g) => g.length > 1).flatMap((g) => g.map((o) => o.reference)),
  );
}
