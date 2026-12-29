import type { Order } from "./generated/prisma/client";
import { Service, Stage } from "./generated/prisma/enums";
import { isRealDate } from "./workingDays";

export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/**
 * Cleans one raw order. Harmless mess is tidied (spaces, letter case). Anything
 * the app can't work with stops the import, because guessing would be worse.
 */
export function cleanOrder(raw: Order): Order {
  const fail = (problem: string): never => {
    throw new Error(`${raw.reference}: ${problem}`);
  };

  if (!(raw.service in Service)) fail(`unknown service "${raw.service}"`);
  if (!(raw.stage in Stage)) fail(`unknown stage "${raw.stage}"`);
  for (const date of [raw.receivedOn, raw.stageSince, raw.neededBy]) {
    if (date !== null && !isRealDate(date)) fail(`bad date "${date}"`);
  }
  if (raw.stage === "ON_HOLD" && !raw.heldFrom) fail("on hold, but heldFrom is missing");

  return {
    reference: raw.reference.trim().toUpperCase(),
    customerName: raw.customerName.trim(),
    email: normaliseEmail(raw.email),
    service: raw.service,
    receivedOn: raw.receivedOn,
    stage: raw.stage,
    stageSince: raw.stageSince,
    neededBy: raw.neededBy,
    heldFrom: raw.heldFrom,
    // May be missing on old orders. It is imported and flagged, not invented.
    holdReason: raw.holdReason?.trim() || null,
  };
}
