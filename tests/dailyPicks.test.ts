import { describe, expect, it } from "vitest";
import { rankOrders } from "@/lib/dailyPicks";
import { sampleOrders } from "./testDb";

const ranked = rankOrders(sampleOrders, "2027-01-11");
const pick = (reference: string) => ranked.find((p) => p.order.reference === reference)!;

describe("daily picks", () => {
  it("ranks the sample orders by slack", () => {
    // Slack worked out by hand from days left minus steps left.
    expect(ranked.map((p) => [p.order.reference, p.slack])).toEqual([
      ["PT-1009", -6],
      ["PT-1001", -4],
      ["PT-1012", -4],
      ["PT-1002", -3],
      ["PT-1003", -3],
      ["PT-1007", -3],
      ["PT-1008", -3],
      ["PT-1010", -2],
      ["PT-1011", -1],
      ["PT-1004", 1],
      ["PT-1006", 2],
    ]);
  });

  it("uses the customer's date when it is earlier than our target", () => {
    expect(pick("PT-1011")).toMatchObject({ deadline: "2027-01-14", deadlineIsCustomers: true });
  });

  it("ignores the customer's date when it is later, so our target still counts", () => {
    expect(pick("PT-1006")).toMatchObject({ deadline: "2027-01-15", deadlineIsCustomers: false });
  });

  it("leaves out delivered orders", () => {
    expect(pick("PT-1005")).toBeUndefined();
  });
});
