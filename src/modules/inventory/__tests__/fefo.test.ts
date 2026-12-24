import { describe, expect, it } from "vitest";
import {
  allocateFefoBatches,
  computeDaysToExpiry,
  computeWeightedAverageCost,
} from "../fefo";

describe("Inventory FEFO & costing helpers", () => {
  it("allocates batches strictly earliest expiry first (nulls last)", () => {
    const result = allocateFefoBatches(
      [
        {
          id: "late",
          batchNumber: "B-LATE",
          expiryDate: "2027-03-10",
          createdAt: "2026-12-01T00:00:00Z",
          remainingQty: "500",
          unitCost: "1.20",
        },
        {
          id: "none",
          batchNumber: "B-NONE",
          expiryDate: null,
          createdAt: "2026-11-01T00:00:00Z",
          remainingQty: "200",
          unitCost: "1.50",
        },
        {
          id: "early",
          batchNumber: "B-EARLY",
          expiryDate: "2027-01-10",
          createdAt: "2026-12-05T00:00:00Z",
          remainingQty: "300",
          unitCost: "1.00",
        },
      ],
      400
    );

    expect(result.isFullyAllocated).toBe(true);
    expect(result.shortfallQty).toBe("0.0000");
    expect(result.allocations).toHaveLength(2);
    expect(result.allocations[0]?.batchNumber).toBe("B-EARLY");
    expect(result.allocations[0]?.allocatedQty).toBe("300.0000");
    expect(result.allocations[1]?.batchNumber).toBe("B-LATE");
    expect(result.allocations[1]?.allocatedQty).toBe("100.0000");
    // 300 * 1.00 + 100 * 1.20 = 420.00
    expect(result.totalCost).toBe("420.00");
    expect(result.weightedUnitCost).toBe("1.0500");
  });

  it("reports shortfall when requested exceeds available stock", () => {
    const result = allocateFefoBatches(
      [
        {
          id: "only",
          batchNumber: "B-1",
          expiryDate: "2027-01-10",
          createdAt: "2026-12-01T00:00:00Z",
          remainingQty: "150",
          unitCost: "2.00",
        },
      ],
      250
    );

    expect(result.isFullyAllocated).toBe(false);
    expect(result.allocatedQty).toBe("150.0000");
    expect(result.shortfallQty).toBe("100.0000");
    expect(result.totalCost).toBe("300.00");
  });

  it("computes days to expiry accurately against IST reference date", () => {
    expect(computeDaysToExpiry("2027-01-10", "2027-01-01")).toBe(9);
    expect(computeDaysToExpiry("2026-12-30", "2027-01-01")).toBe(-2);
    expect(computeDaysToExpiry(null, "2027-01-01")).toBeNull();
  });

  it("computes weighted average unit cost using decimal-safe math", () => {
    // 500g @ 1.20 + 300g @ 1.00 = 900.00 / 800g = 1.1250
    expect(computeWeightedAverageCost("500", "1.20", "300", "1.00")).toBe("1.1250");
    // From zero stock, adopts incoming cost
    expect(computeWeightedAverageCost("0", "0", "250", "2.45")).toBe("2.4500");
  });
});
