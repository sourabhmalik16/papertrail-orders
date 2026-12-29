import { beforeEach, describe, expect, it } from "vitest";
import { TODAY } from "@/lib/clock";
import type { Db } from "@/lib/db";
import { moveOrder, parseMove } from "@/lib/moves";
import { createTestDb } from "./testDb";

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
});

const send = (reference: string, body: object) => moveOrder(db, reference, parseMove({ by: "Ravi", ...body }));
const historyOf = (orderReference: string) => db.change.findMany({ where: { orderReference } });

describe("moving to the next stage", () => {
  it("moves one step and records what changed, when and who", async () => {
    const order = await send("PT-1003", { action: "advance", to: "DOCS_CHECKED" });
    expect(order).toMatchObject({ stage: "DOCS_CHECKED", stageSince: TODAY });

    const [change] = await historyOf("PT-1003");
    expect(change).toMatchObject({
      type: "ADVANCE",
      fromStage: "RECEIVED",
      toStage: "DOCS_CHECKED",
      changedBy: "Ravi",
    });
    expect(change!.changedAt).toBeInstanceOf(Date);
  });

  it.each([
    ["skipping a stage", "PT-1003", "SUBMITTED"],
    ["going backwards", "PT-1001", "DOCS_CHECKED"],
    ["leaving Delivered", "PT-1005", "DELIVERED"],
    ["advancing while on hold", "PT-1004", "DOCS_CHECKED"],
    ["using advance to skip the hold reason", "PT-1003", "ON_HOLD"],
    ["an unknown stage", "PT-1003", "LOST"],
  ])("rejects %s and changes nothing", async (_name, reference, to) => {
    const before = await db.order.findUnique({ where: { reference } });
    await expect(send(reference, { action: "advance", to })).rejects.toMatchObject({ status: 409 });
    expect(await db.order.findUnique({ where: { reference } })).toEqual(before);
    expect(await historyOf(reference)).toEqual([]);
  });

  it("moves only one stage when the button is clicked twice", async () => {
    const click = () => send("PT-1003", { action: "advance", to: "DOCS_CHECKED" });
    const results = await Promise.allSettled([click(), click()]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await historyOf("PT-1003")).toHaveLength(1);
    expect((await db.order.findUnique({ where: { reference: "PT-1003" } }))!.stage).toBe("DOCS_CHECKED");
  });
});

describe("holds", () => {
  it.each(["PT-1003", "PT-1002", "PT-1001", "PT-1010"])(
    "%s goes on hold and returns to the stage it left",
    async (reference) => {
      const { stage } = (await db.order.findUnique({ where: { reference } }))!;
      const held = await send(reference, { action: "hold", reason: "Name mismatch" });
      expect(held).toMatchObject({ stage: "ON_HOLD", heldFrom: stage, holdReason: "Name mismatch" });

      const released = await send(reference, { action: "release" });
      expect(released).toMatchObject({ stage, heldFrom: null, holdReason: null });
      // The reason is cleared from the order but stays in the history.
      expect((await historyOf(reference)).map((c) => c.note)).toEqual(["Name mismatch", null]);
    },
  );

  it("requires a reason, and spaces don't count", async () => {
    await expect(async () => send("PT-1003", { action: "hold", reason: "   " })).rejects.toMatchObject({
      status: 400,
    });
  });

  it("rejects holding a delivered order, holding twice, and releasing an order not on hold", async () => {
    const conflict = { status: 409 };
    await expect(send("PT-1005", { action: "hold", reason: "x" })).rejects.toMatchObject(conflict);
    await expect(send("PT-1004", { action: "hold", reason: "x" })).rejects.toMatchObject(conflict);
    await expect(send("PT-1003", { action: "release" })).rejects.toMatchObject(conflict);
  });

  it("can release an imported hold that has no reason", async () => {
    expect(await send("PT-1009", { action: "release" })).toMatchObject({ stage: "DOCS_CHECKED" });
  });
});

describe("bad requests", () => {
  it.each([null, "text", {}, { by: "Ravi" }, { by: "Ravi", action: "delete" }, { action: "release" }])(
    "rejects %j",
    (body) => {
      expect(() => parseMove(body)).toThrow(expect.objectContaining({ status: 400 }));
    },
  );

  it("says when the order doesn't exist", async () => {
    await expect(send("PT-9999", { action: "release" })).rejects.toMatchObject({ status: 404 });
  });
});
