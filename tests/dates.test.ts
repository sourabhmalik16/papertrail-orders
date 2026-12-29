import { describe, expect, it } from "vitest";
import { dueDate, neededBeforeDue, possibleDuplicates, timing } from "@/lib/orders";
import { addWorkingDays, isRealDate, workingDaysBetween } from "@/lib/workingDays";
import { sampleOrders } from "./testDb";

const TODAY = "2027-01-11"; // a Monday
const sample = (reference: string) =>
  sampleOrders.find((o: { reference: string }) => o.reference === reference);

describe("due dates", () => {
  // Worked out by hand on a calendar, not copied from the code's output.
  it.each([
    ["FINGERPRINT", "2027-01-07", "2027-01-12", "crosses a weekend"],
    ["FINGERPRINT", "2027-01-08", "2027-01-13", "received on a Friday, so day 1 is Monday"],
    ["POLICE_CERT", "2027-01-02", "2027-01-15", "received on a Saturday"],
    ["POLICE_CERT", "2026-12-24", "2027-01-07", "public holidays still count as working days"],
    ["APOSTILLE", "2026-12-31", "2027-01-11", "crosses the new year"],
  ] as const)("%s received %s is due %s (%s)", (service, receivedOn, expected, _why) => {
    expect(dueDate({ service, receivedOn })).toBe(expected);
  });
});

describe("late and at risk", () => {
  const fingerprint = (receivedOn: string, stage: "RECEIVED" | "DELIVERED" = "RECEIVED") =>
    timing({ service: "FINGERPRINT", receivedOn, stage }, TODAY);

  it.each([
    ["2027-01-05", "2027-01-08", "LATE"],
    ["2027-01-06", "2027-01-11", "AT_RISK"], // due today is not late yet
    ["2027-01-08", "2027-01-13", "AT_RISK"], // exactly 2 working days left
    ["2027-01-11", "2027-01-14", "ON_TRACK"],
  ])("received %s, due %s is %s", (receivedOn, due, expected) => {
    expect(dueDate({ service: "FINGERPRINT", receivedOn })).toBe(due);
    expect(fingerprint(receivedOn)).toBe(expected);
  });

  it("never calls a delivered order late", () => {
    expect(fingerprint("2026-12-01", "DELIVERED")).toBe("DONE");
  });

  it("looks past the weekend for at risk", () => {
    // Friday 8 Jan: the next 2 working days are Monday and Tuesday.
    const order = { service: "FINGERPRINT", receivedOn: "2027-01-07", stage: "RECEIVED" } as const;
    expect(timing(order, "2027-01-08")).toBe("AT_RISK");
  });

  it("keeps the clock running while an order is on hold", () => {
    expect(timing(sample("PT-1009"), TODAY)).toBe("LATE");
  });
});

describe("untidy sample data", () => {
  it("tidies the email that has capitals and a trailing space", () => {
    expect(sample("PT-1003").email).toBe("mei.tanaka@example.com");
  });

  it("flags the two matching fingerprint orders, and only those", () => {
    expect([...possibleDuplicates(sampleOrders)].sort()).toEqual(["PT-1007", "PT-1008"]);
  });

  it("flags orders the customer needs before our own target", () => {
    const flagged = sampleOrders.filter(neededBeforeDue).map((o: { reference: string }) => o.reference);
    expect(flagged).toEqual(["PT-1007", "PT-1008", "PT-1011"]);
  });
});

describe("working day helpers", () => {
  it("counts in both directions", () => {
    expect(workingDaysBetween("2027-01-08", "2027-01-11")).toBe(1);
    expect(workingDaysBetween("2027-01-11", "2027-01-08")).toBe(-1);
    expect(workingDaysBetween("2027-01-11", "2027-01-11")).toBe(0);
  });

  it("agrees with addWorkingDays", () => {
    expect(workingDaysBetween(TODAY, addWorkingDays(TODAY, 7))).toBe(7);
  });

  it("rejects dates that don't exist", () => {
    expect(isRealDate("2027-02-30")).toBe(false);
    expect(isRealDate("11/01/2027")).toBe(false);
  });
});
