import { describe, expect, it } from "vitest";
import { calculateEventProfitability } from "../profitability";

describe("calculateEventProfitability", () => {
  it("calculates stall COGS, wastage loss, gross/net profit and payment variance accurately", () => {
    const res = calculateEventProfitability({
      transfers: [
        { transferredQty: 10, soldQty: 5, returnedQty: 4, wastedQty: 1, unitCost: 100 },
      ],
      sales: [
        { totalAmount: 1000, paymentMethod: "cash" },
        { totalAmount: 1200, paymentMethod: "upi" },
        { totalAmount: 200, paymentMethod: "card" },
      ],
      expenses: [{ amount: 500 }, { amount: 440 }],
      actualCashCounted: 950,
      actualUpiReceived: 1200,
    });

    expect(res.totalTransferredQty).toBe("10.0000");
    expect(res.totalSoldQty).toBe("5.0000");
    expect(res.totalReturnedQty).toBe("4.0000");
    expect(res.totalWastedQty).toBe("1.0000");
    expect(res.wastagePercent).toBe("10.00");
    expect(res.totalRevenue).toBe("2400.00");
    expect(res.totalCogs).toBe("500.00");
    expect(res.wastageLoss).toBe("100.00");
    expect(res.totalExpenses).toBe("940.00");
    expect(res.grossProfit).toBe("1900.00");
    expect(res.netProfit).toBe("860.00");
    expect(res.paymentVariance).toBe("-50.00");
  });

  it("does not count transferred stock with zero sales as revenue", () => {
    const res = calculateEventProfitability({
      transfers: [
        { transferredQty: 20, soldQty: 0, returnedQty: 20, wastedQty: 0, unitCost: 85.5 },
      ],
      sales: [],
      expenses: [{ amount: 1500 }],
    });

    expect(res.totalRevenue).toBe("0.00");
    expect(res.totalCogs).toBe("0.00");
    expect(res.wastagePercent).toBe("0.00");
    expect(res.netProfit).toBe("-1500.00");
    expect(res.paymentVariance).toBe("0.00");
  });
});
