import { describe, expect, it } from "vitest";
import { computeOrderTotals } from "../calculations";

describe("computeOrderTotals edge cases", () => {
  it("handles empty line items safely", () => {
    const res = computeOrderTotals({ items: [] });
    expect(res.subtotal).toBe("0.00");
    expect(res.taxAmount).toBe("0.00");
    expect(res.totalAmount).toBe("0.00");
    expect(res.balanceDue).toBe("0.00");
  });

  it("handles zero-discount zero-tax items accurately", () => {
    const res = computeOrderTotals({
      items: [
        { quantity: 3, unitPrice: "125.00", gstRatePercent: 0, taxInclusive: false },
      ],
    });
    expect(res.taxableAmount).toBe("375.00");
    expect(res.taxAmount).toBe("0.00");
    expect(res.totalAmount).toBe("375.00");
  });

  it("avoids floating-point drift across 200 line items", () => {
    const items = Array.from({ length: 200 }, () => ({
      quantity: 1,
      unitPrice: "0.10",
      gstRatePercent: 0,
      taxInclusive: false,
    }));
    const res = computeOrderTotals({ items });
    expect(res.subtotal).toBe("20.00");
    expect(res.totalAmount).toBe("20.00");
  });

  it("splits intra-state CGST+SGST and applies inter-state IGST cleanly", () => {
    const intra = computeOrderTotals({
      items: [{ quantity: 1, unitPrice: "1000.00", gstRatePercent: 18, taxInclusive: false }],
      supplierStateCode: "06",
      placeOfSupplyStateCode: "06",
    });
    expect(intra.cgstAmount).toBe("90.00");
    expect(intra.sgstAmount).toBe("90.00");
    expect(intra.igstAmount).toBe("0.00");
    expect(intra.totalAmount).toBe("1180.00");

    const inter = computeOrderTotals({
      items: [{ quantity: 1, unitPrice: "1000.00", gstRatePercent: 18, taxInclusive: false }],
      supplierStateCode: "06",
      placeOfSupplyStateCode: "07",
    });
    expect(inter.cgstAmount).toBe("0.00");
    expect(inter.sgstAmount).toBe("0.00");
    expect(inter.igstAmount).toBe("180.00");
    expect(inter.totalAmount).toBe("1180.00");
  });

  it("handles tax-inclusive pricing without double-taxing", () => {
    const inc = computeOrderTotals({
      items: [{ quantity: 1, unitPrice: "118.00", gstRatePercent: 18, taxInclusive: true }],
      supplierStateCode: "06",
      placeOfSupplyStateCode: "06",
    });
    expect(inc.taxableAmount).toBe("100.00");
    expect(inc.cgstAmount).toBe("9.00");
    expect(inc.sgstAmount).toBe("9.00");
    expect(inc.totalAmount).toBe("118.00");
  });
});
