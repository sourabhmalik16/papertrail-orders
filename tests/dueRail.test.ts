import { describe, expect, it } from "vitest";
import { dueRail } from "@/lib/dueRail";
import { addWorkingDays } from "@/lib/workingDays";
import { sampleOrders } from "./testDb";

const TODAY = "2027-01-11";
const summary = (today: string) =>
  dueRail(sampleOrders, today)
    .filter((column) => column.orders.length > 0)
    .map((column) => [column.date, column.orders.map((o) => o.reference)]);

describe("due date rail", () => {
  it("puts each open order on its due date and leaves out delivered ones", () => {
    expect(summary(TODAY)).toEqual([
      ["2027-01-06", ["PT-1009"]],
      ["2027-01-07", ["PT-1001"]],
      ["2027-01-08", ["PT-1010", "PT-1012"]],
      ["2027-01-11", ["PT-1002"]],
      ["2027-01-12", ["PT-1003"]],
      ["2027-01-13", ["PT-1007", "PT-1008"]],
      ["2027-01-15", ["PT-1006"]],
      ["2027-01-18", ["PT-1004"]],
      ["2027-01-22", ["PT-1011"]],
    ]);
  });

  it.each(["2027-03-01", "2026-12-01"])("never hides an order, even seen from %s", (today) => {
    expect(dueRail(sampleOrders, today).flatMap((column) => column.orders)).toHaveLength(11);
  });

  it("steps back over a weekend", () => {
    expect(addWorkingDays(TODAY, -1)).toBe("2027-01-08");
  });
});
