import { describe, expect, it } from "vitest";
import { calculateMonthlyDepreciation } from "../depreciation";

describe("calculateMonthlyDepreciation", () => {
  it("calculates straight-line (SLM) monthly depreciation accurately", () => {
    const res = calculateMonthlyDepreciation({
      method: "straight_line",
      purchasePrice: 120000,
      salvageValue: 0,
      accumulatedDepreciation: 0,
      usefulLifeMonths: 60,
      annualDepreciationRate: 0,
    });

    expect(res.openingBookValue).toBe("120000.00");
    expect(res.depreciationAmount).toBe("2000.00");
    expect(res.closingBookValue).toBe("118000.00");
  });

  it("calculates WDV monthly depreciation accurately", () => {
    const res = calculateMonthlyDepreciation({
      method: "wdv",
      purchasePrice: 100000,
      salvageValue: 5000,
      accumulatedDepreciation: 20000,
      usefulLifeMonths: 60,
      annualDepreciationRate: 15,
    });

    // Opening BV = 80000; monthly WDV = 80000 * 0.15 / 12 = 1000.00
    expect(res.openingBookValue).toBe("80000.00");
    expect(res.depreciationAmount).toBe("1000.00");
    expect(res.closingBookValue).toBe("79000.00");
  });

  it("caps depreciation at salvage value floor", () => {
    const res = calculateMonthlyDepreciation({
      method: "straight_line",
      purchasePrice: 100000,
      salvageValue: 10000,
      accumulatedDepreciation: 89200,
      usefulLifeMonths: 60,
      annualDepreciationRate: 0,
    });

    // Normal SLM = 90000 / 60 = 1500, but only 800 remains above salvage floor (10000)
    expect(res.openingBookValue).toBe("10800.00");
    expect(res.depreciationAmount).toBe("800.00");
    expect(res.closingBookValue).toBe("10000.00");
  });

  it("returns zero depreciation when method is none", () => {
    const res = calculateMonthlyDepreciation({
      method: "none",
      purchasePrice: 50000,
      salvageValue: 0,
      accumulatedDepreciation: 0,
      usefulLifeMonths: 60,
      annualDepreciationRate: 0,
    });

    expect(res.depreciationAmount).toBe("0.00");
    expect(res.closingBookValue).toBe("50000.00");
  });
});
