import { describe, expect, it } from "vitest";
import { formatISTDate, getIndianFinancialYear } from "@/lib/datetime";

describe("Asia/Kolkata datetime & Indian financial year", () => {
  it("resolves April–December dates to current start year FY", () => {
    const fy = getIndianFinancialYear("2026-12-24T09:00:00Z");
    expect(fy.label).toBe("FY 2026-27");
    expect(fy.startDateISO).toBe("2026-04-01");
    expect(fy.endDateISO).toBe("2027-03-31");
  });

  it("resolves January–March dates to previous start year FY", () => {
    const fy = getIndianFinancialYear("2027-03-31T10:00:00Z");
    expect(fy.label).toBe("FY 2026-27");
  });

  it("handles UTC midnight boundary in IST correctly (31 Mar UTC -> 1 Apr IST)", () => {
    const fy = getIndianFinancialYear("2027-03-31T20:00:00Z");
    expect(fy.label).toBe("FY 2027-28");
  });

  it("formats IST date cleanly", () => {
    expect(formatISTDate("2026-12-24T10:00:00Z")).toContain("2026");
  });
});
