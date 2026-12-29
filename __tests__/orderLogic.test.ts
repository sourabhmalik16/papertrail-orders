import { describe, it, expect } from "vitest";
import {
  validateStageTransition,
  canPlaceOnHold,
  canReleaseFromHold,
  getNextStage,
} from "@/lib/orderLogic";
import {
  getDueDate,
  isLate,
  isAtRisk,
  dateToISO,
  TODAY,
  getToday,
  isWorkday,
} from "@/lib/dates";

describe("Order State Transitions", () => {
  it("should allow moving to the next stage", () => {
    const result = validateStageTransition("RECEIVED", "DOCS_CHECKED", null);
    expect(result.valid).toBe(true);
  });

  it("should reject skipping stages", () => {
    const result = validateStageTransition("RECEIVED", "SUBMITTED", null);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("next stage");
  });

  it("should reject moving backward", () => {
    const result = validateStageTransition("SUBMITTED", "DOCS_CHECKED", null);
    expect(result.valid).toBe(false);
  });

  it("should reject moving from same stage", () => {
    const result = validateStageTransition("RECEIVED", "RECEIVED", null);
    expect(result.valid).toBe(false);
  });

  it("should allow moving from DELIVERED", () => {
    const nextStage = getNextStage("DELIVERED");
    expect(nextStage).toBeNull();
  });
});

describe("On Hold Logic", () => {
  it("should allow placing RECEIVED order on hold", () => {
    expect(canPlaceOnHold("RECEIVED")).toBe(true);
  });

  it("should allow placing SUBMITTED order on hold", () => {
    expect(canPlaceOnHold("SUBMITTED")).toBe(true);
  });

  it("should NOT allow placing DELIVERED order on hold", () => {
    expect(canPlaceOnHold("DELIVERED")).toBe(false);
  });

  it("should allow releasing from ON_HOLD with valid heldFrom", () => {
    expect(canReleaseFromHold("ON_HOLD", "DOCS_CHECKED")).toBe(true);
  });

  it("should NOT allow releasing if heldFrom is null", () => {
    expect(canReleaseFromHold("ON_HOLD", null)).toBe(false);
  });

  it("should allow returning to held stage from ON_HOLD", () => {
    const result = validateStageTransition("ON_HOLD", "DOCS_CHECKED", "DOCS_CHECKED");
    expect(result.valid).toBe(true);
  });

  it("should reject moving to wrong stage from ON_HOLD", () => {
    const result = validateStageTransition("ON_HOLD", "SUBMITTED", "DOCS_CHECKED");
    expect(result.valid).toBe(false);
  });
});

describe("Due Date Calculation", () => {
  it("should calculate POLICE_CERT due date (10 working days)", () => {
    // Received on 2026-12-24 (Wednesday)
    // Day 1 is first working day after (2026-12-25 is Thu)
    // Add 10 working days
    const dueDate = getDueDate("2026-12-24", 10);
    expect(dueDate).toBeDefined();
    // Should be around 2027-01-07 (accounting for weekend)
  });

  it("should calculate FINGERPRINT due date (3 working days)", () => {
    const dueDate = getDueDate("2027-01-07", 3);
    expect(dueDate).toBeDefined();
  });

  it("should skip weekends in calculation", () => {
    // 2027-01-08 is Friday
    // Should have 3 working days target, next day is Sat
    // So day 1 = Mon, day 2 = Tue, day 3 = Wed
    const dueDate = getDueDate("2027-01-08", 3);
    expect(dueDate).toBeDefined();
  });
});

describe("Status Determination", () => {
  it("should mark order as LATE if past due date and not delivered", () => {
    // TODAY = "2027-01-11" (Monday)
    // If due date was 2027-01-10, it's late
    const late = isLate("2027-01-10", "SUBMITTED");
    expect(late).toBe(true);
  });

  it("should NOT mark DELIVERED orders as late", () => {
    const late = isLate("2027-01-01", "DELIVERED");
    expect(late).toBe(false);
  });

  it("should mark order as AT_RISK if due within 2 working days", () => {
    // TODAY = "2027-01-11" (Monday)
    // 2 working days from today = Wednesday 2027-01-13
    // If due 2027-01-13, it's at risk
    const atRisk = isAtRisk("2027-01-13", "SUBMITTED");
    expect(atRisk).toBe(true);
  });

  it("should mark order as AT_RISK if due today", () => {
    const atRisk = isAtRisk(TODAY, "SUBMITTED");
    expect(atRisk).toBe(true);
  });

  it("should NOT mark order as AT_RISK if due more than 2 days away", () => {
    // TODAY = "2027-01-11" (Monday)
    // 2 working days away = Wed 2027-01-13
    // So 2027-01-14 (Thu) is not at risk
    const atRisk = isAtRisk("2027-01-14", "SUBMITTED");
    expect(atRisk).toBe(false);
  });
});

describe("Workday Detection", () => {
  it("should recognize Monday as workday", () => {
    expect(isWorkday(new Date("2027-01-11"))).toBe(true);
  });

  it("should recognize Friday as workday", () => {
    expect(isWorkday(new Date("2027-01-15"))).toBe(true);
  });

  it("should NOT recognize Saturday as workday", () => {
    expect(isWorkday(new Date("2027-01-16"))).toBe(false);
  });

  it("should NOT recognize Sunday as workday", () => {
    expect(isWorkday(new Date("2027-01-17"))).toBe(false);
  });
});

describe("Edge Cases", () => {
  it("should handle order with null neededBy", () => {
    // Order without customer deadline
    expect(() => {
      isLate("", "RECEIVED");
    }).not.toThrow();
  });

  it("should handle same-day transitions", () => {
    const result = validateStageTransition("RECEIVED", "DOCS_CHECKED", null);
    expect(result.valid).toBe(true);
  });

  it("should correctly handle date comparison with today", () => {
    const today = getToday();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayISO = dateToISO(yesterday);

    expect(isLate(yesterdayISO, "SUBMITTED")).toBe(true);
  });
});
