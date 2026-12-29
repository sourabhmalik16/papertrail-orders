import type { Db } from "./db";
import { now, TODAY } from "./clock";
import type { ChangeType } from "./generated/prisma/enums";
import { nextStage, STAGE_LABELS, type Order, type Stage } from "./orders";

export type Move = { by: string } & (
  // The caller says where it expects the order to go, so a double click or a
  // stale page can't push an order two stages.
  | { action: "advance"; to: string }
  | { action: "hold"; reason: string }
  | { action: "release" }
);

export class MoveError extends Error {
  constructor(
    readonly status: 400 | 404 | 409,
    message: string,
  ) {
    super(message);
  }
}

/** Checks the shape of an untrusted request body. The rules are in planMove. */
export function parseMove(body: unknown): Move {
  const input = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const text = (key: string) => (typeof input[key] === "string" ? input[key].trim() : "");

  const by = text("by");
  if (!by) throw new MoveError(400, "Enter your name so the change can be recorded.");

  switch (input.action) {
    case "advance":
      if (!text("to")) throw new MoveError(400, "Say which stage the order should move to.");
      return { action: "advance", to: text("to"), by };
    case "hold":
      if (!text("reason")) throw new MoveError(400, "A reason is required to put an order on hold.");
      return { action: "hold", reason: text("reason"), by };
    case "release":
      return { action: "release", by };
    default:
      throw new MoveError(400, "Action must be advance, hold or release.");
  }
}

type Plan = {
  type: ChangeType;
  stage: Stage;
  heldFrom: Stage | null;
  holdReason: string | null;
};

/** Every stage rule lives here. Returns the new state or throws a MoveError. */
export function planMove(order: Pick<Order, "stage" | "heldFrom">, move: Move): Plan {
  switch (move.action) {
    case "advance": {
      if (order.stage === "ON_HOLD") {
        throw new MoveError(409, "Take the order off hold before moving it on.");
      }
      const next = nextStage(order.stage);
      if (!next) throw new MoveError(409, "This order is already delivered.");
      if (move.to !== next) {
        throw new MoveError(
          409,
          `This order is at ${STAGE_LABELS[order.stage]}, so it can only move to ${STAGE_LABELS[next]}.`,
        );
      }
      return { type: "ADVANCE", stage: next, heldFrom: null, holdReason: null };
    }
    case "hold":
      if (order.stage === "ON_HOLD") throw new MoveError(409, "This order is already on hold.");
      if (order.stage === "DELIVERED") {
        throw new MoveError(409, "A delivered order can't be put on hold.");
      }
      return { type: "HOLD", stage: "ON_HOLD", heldFrom: order.stage, holdReason: move.reason };
    case "release":
      if (order.stage !== "ON_HOLD") throw new MoveError(409, "This order is not on hold.");
      if (!order.heldFrom) {
        throw new MoveError(409, "We don't know which stage this order was held from.");
      }
      return { type: "RELEASE", stage: order.heldFrom, heldFrom: null, holdReason: null };
  }
}

/** Applies a move and records it in the history. Both happen, or neither does. */
export async function moveOrder(db: Db, reference: string, move: Move): Promise<Order> {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { reference } });
    if (!order) throw new MoveError(404, `There is no order ${reference}.`);

    const { type, ...state } = planMove(order, move);

    // Matching on the stage we just read means that if someone else moved the
    // order in between, nothing is updated and we say so.
    const { count } = await tx.order.updateMany({
      where: { reference, stage: order.stage },
      data: { ...state, stageSince: TODAY },
    });
    if (count === 0) throw new MoveError(409, "Someone else just changed this order. Reload it.");

    await tx.change.create({
      data: {
        orderReference: reference,
        type,
        fromStage: order.stage,
        toStage: state.stage,
        note: state.holdReason,
        changedBy: move.by,
        changedAt: now(),
      },
    });
    return tx.order.findUniqueOrThrow({ where: { reference } });
  });
}
