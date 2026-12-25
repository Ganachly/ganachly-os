import { describe, expect, it } from "vitest";
import { calculateNetSalary } from "../payroll";

describe("calculateNetSalary", () => {
  it("prorates monthly salary with allowances, overtime, and deductions", () => {
    const res = calculateNetSalary({
      payBasis: "monthly",
      baseSalary: 18000,
      hraAllowance: 3000,
      otherAllowances: 0,
      defaultDeductions: 500,
      daysWorked: 25,
      standardDaysInMonth: 30,
      overtimeBonus: 1200,
      advancesDeducted: 2000,
      otherDeductions: 200,
    });

    // (21000 * 25 / 30) = 17500.00; + 1200 - 2000 - (500 + 200) = 16000.00
    expect(res.grossSalary).toBe("17500.00");
    expect(res.totalOtherDeductions).toBe("700.00");
    expect(res.netPayable).toBe("16000.00");
  });

  it("supports daily pay basis for casual event staff", () => {
    const res = calculateNetSalary({
      payBasis: "daily",
      baseSalary: 850,
      daysWorked: 3,
      overtimeBonus: 150,
      advancesDeducted: 500,
    });

    expect(res.grossSalary).toBe("2550.00");
    expect(res.netPayable).toBe("2200.00");
  });

  it("supports hourly pay basis and floors net payable at zero", () => {
    const res = calculateNetSalary({
      payBasis: "hourly",
      baseSalary: 120,
      daysWorked: 0,
      hoursWorked: 10,
      advancesDeducted: 2000,
    });

    expect(res.grossSalary).toBe("1200.00");
    expect(res.netPayable).toBe("0.00");
  });
});
