import { describe, expect, it } from "vitest";
import { resolveDashboardDateRange } from "../date-filters";

describe("resolveDashboardDateRange", () => {
  const fixedNow = new Date("2026-12-25T06:00:00Z"); // 2026-12-25 11:30 IST (Friday)

  it("resolves today, yesterday, and this_week in IST", () => {
    expect(resolveDashboardDateRange({ preset: "today", now: fixedNow })).toMatchObject({
      from: "2026-12-25",
      to: "2026-12-25",
    });
    expect(resolveDashboardDateRange({ preset: "yesterday", now: fixedNow })).toMatchObject({
      from: "2026-12-24",
      to: "2026-12-24",
    });
    expect(resolveDashboardDateRange({ preset: "this_week", now: fixedNow })).toMatchObject({
      from: "2026-12-21",
      to: "2026-12-25",
    });
  });

  it("resolves this_month, prev_month, and Indian FY (Apr-Mar)", () => {
    expect(resolveDashboardDateRange({ preset: "this_month", now: fixedNow })).toMatchObject({
      from: "2026-12-01",
      to: "2026-12-25",
    });
    expect(resolveDashboardDateRange({ preset: "prev_month", now: fixedNow })).toMatchObject({
      from: "2026-11-01",
      to: "2026-11-30",
    });
    expect(resolveDashboardDateRange({ preset: "fy", now: fixedNow })).toMatchObject({
      from: "2026-04-01",
      to: "2027-03-31",
      label: "FY 2026-27",
    });
  });

  it("swaps inverted custom dates cleanly", () => {
    expect(
      resolveDashboardDateRange({
        preset: "custom",
        from: "2026-12-20",
        to: "2026-12-05",
        now: fixedNow,
      })
    ).toMatchObject({
      from: "2026-12-05",
      to: "2026-12-20",
    });
  });
});
