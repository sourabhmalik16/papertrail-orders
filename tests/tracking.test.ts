import { beforeAll, describe, expect, it } from "vitest";
import type { Db } from "@/lib/db";
import { trackOrder } from "@/lib/tracking";
import { createTestDb } from "./testDb";

let db: Db;
beforeAll(async () => {
  db = await createTestDb();
});
const track = (reference: string, email: string) => trackOrder(db, { reference, email }, "2027-01-11");

describe("customer status page", () => {
  it("accepts any letter case and stray spaces", async () => {
    expect((await track(" pt-1003 ", "MEI.tanaka@example.com ")).reference).toBe("PT-1003");
  });

  it("gives the same answer for a wrong email and an unknown order", async () => {
    const wrongEmail = await track("PT-1001", "someone@example.com").catch((e) => e);
    const noOrder = await track("PT-9999", "asha.menon@example.com").catch((e) => e);
    expect(wrongEmail).toMatchObject({ status: 404 });
    expect([noOrder.status, noOrder.message]).toEqual([wrongEmail.status, wrongEmail.message]);
  });

  it("does not send the staff's hold reason", async () => {
    const view = await track("PT-1004", "lucas.pereira@example.com");
    expect(view.paused).toBe(true);
    expect(JSON.stringify(view)).not.toContain("Passport scan unreadable");
  });

  it("sends only the fields meant for customers", async () => {
    expect(Object.keys(await track("PT-1002", "daniel.okoro@example.com")).sort()).toEqual([
      "detail", "expectedBy", "headline", "paused", "receivedOn", "reference", "service", "steps",
    ]);
  });

  it("does not promise a date that has already passed", async () => {
    const view = await track("PT-1001", "asha.menon@example.com");
    expect(view.expectedBy).toBeNull();
    expect(view.detail).toContain("longer than we planned");
  });
});
