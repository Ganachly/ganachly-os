import { describe, expect, it } from "vitest";
import {
  addMoney,
  divMoney,
  formatINR,
  isBalanced,
  mulMoney,
  roundQty,
  subMoney,
  sumMoney,
} from "@/lib/decimal";

describe("decimal money & quantity helpers", () => {
  it("avoids floating-point drift on 0.1 + 0.2", () => {
    expect(addMoney("0.1", "0.2").toFixed(2)).toBe("0.30");
    expect(addMoney(0.1, 0.2).toFixed(2)).toBe("0.30");
  });

  it("handles subtraction, multiplication, and division safely", () => {
    expect(subMoney("1000.00", "333.33").toFixed(2)).toBe("666.67");
    expect(mulMoney("149.50", "3").toFixed(2)).toBe("448.50");
    expect(divMoney("100", "3").toFixed(2)).toBe("33.33");
  });

  it("throws on division by zero", () => {
    expect(() => divMoney("100", "0")).toThrow(/Division by zero/);
  });

  it("rounds inventory quantities to 4 decimal places", () => {
    expect(roundQty("1.23456").toFixed(4)).toBe("1.2346");
  });

  it("checks balanced double-entry journal lines", () => {
    expect(isBalanced(["1200.50", "300.25"], ["1500.75"])).toBe(true);
    expect(isBalanced(["1200.50"], ["1200.49"])).toBe(false);
    expect(sumMoney(["10.10", "20.20", "30.30"]).toFixed(2)).toBe("60.60");
  });

  it("formats INR with Indian grouping", () => {
    const formatted = formatINR("123456.78");
    expect(formatted).toContain("1,23,456.78");
    expect(formatted).toContain("₹");
  });
});
