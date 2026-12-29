import type { Db } from "./db";
import { normaliseEmail } from "./importOrders";
import { dueDate, SERVICES, STAGES, timing, type Order, type Stage } from "./orders";
import { RequestError } from "./requestError";

/** Everything a customer is allowed to see. Nothing else leaves the server. */
export type TrackingView = {
  reference: string;
  service: string;
  receivedOn: string;
  headline: string;
  detail: string;
  expectedBy: string | null;
  paused: boolean;
  steps: { label: string; state: "done" | "current" | "todo" }[];
};

const STEPS: Record<(typeof STAGES)[number], { label: string; headline: string; detail: string }> = {
  RECEIVED: {
    label: "Order received",
    headline: "We have your order",
    detail: "Next, we'll check that your documents are complete and readable.",
  },
  DOCS_CHECKED: {
    label: "Documents checked",
    headline: "Your documents have been checked",
    detail: "Next, we'll send your application to the issuing office.",
  },
  SUBMITTED: {
    label: "Sent to the issuing office",
    headline: "Your application is with the issuing office",
    detail: "We're waiting for them to issue your document.",
  },
  ISSUED: {
    label: "Document issued",
    headline: "Your document is ready",
    detail: "Next, we'll send it to you.",
  },
  DELIVERED: {
    label: "Delivered",
    headline: "Your document has been delivered",
    detail: "This order is complete.",
  },
};

export function customerView(order: Order, today: string): TrackingView {
  const paused = order.stage === "ON_HOLD";
  const reached = (paused ? order.heldFrom : order.stage) as Exclude<Stage, "ON_HOLD">;
  const position = STAGES.indexOf(reached);
  const status = timing(order, today);

  const view: TrackingView = {
    reference: order.reference,
    service: SERVICES[order.service].label,
    receivedOn: order.receivedOn,
    headline: STEPS[reached].headline,
    detail: STEPS[reached].detail,
    // Only give a date we still believe in.
    expectedBy: !paused && (status === "ON_TRACK" || status === "AT_RISK") ? dueDate(order) : null,
    paused,
    steps: STAGES.map((stage, index) => ({
      label: STEPS[stage].label,
      state:
        index < position || reached === "DELIVERED" ? "done" : index === position ? "current" : "todo",
    })),
  };

  if (paused) {
    // The recorded reason is a staff note, so it is never sent to the customer.
    view.headline = "Your order is paused";
    view.detail =
      "Something needs to be sorted out before we can continue. Contact us with your order reference and we'll explain what's needed.";
  } else if (status === "LATE") {
    view.detail += " This is taking longer than we planned, and we're sorry for the delay.";
  }
  return view;
}

export async function trackOrder(db: Db, body: unknown, today: string): Promise<TrackingView> {
  const input = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const reference = typeof input.reference === "string" ? input.reference.trim().toUpperCase() : "";
  const email = typeof input.email === "string" ? normaliseEmail(input.email) : "";
  if (!reference || !email) throw new RequestError(400, "Enter your order reference and email.");

  const order = await db.order.findUnique({ where: { reference } });
  // The same answer for a wrong reference and a wrong email, so nobody can use
  // this page to find out which references exist.
  if (!order || order.email !== email) {
    throw new RequestError(
      404,
      "We couldn't find an order with that reference and email. Check both and try again.",
    );
  }
  return customerView(order, today);
}
