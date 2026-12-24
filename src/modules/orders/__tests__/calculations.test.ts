import { describe, expect, it } from "vitest";
import { computeOrderTotals } from "../calculations";

describe("computeOrderTotals", () => {
  it("computes intra-state Haryana (06) tax-inclusive order with advance & balance", () => {
    const res = computeOrderTotals({
      items: [
        { quantity: 2, unitPrice: "150.00", gstRatePercent: "5.00", taxInclusive: true },
        { quantity: 1, unitPrice: "200.00", gstRatePercent: "5.00", taxInclusive: true },
      ],
      supplierStateCode: "06",
      placeOfSupplyStateCode: "06",
      packagingCharges: "20.00",
      advanceAmount: "200.00",
    });

    expect(res.subtotal).toBe("500.00");
    expect(res.igstAmount).toBe("0.00");
    expect(res.totalAmount).toBe("520.00");
    expect(res.balanceDue).toBe("320.00");
    expect(Number(res.cgstAmount) + Number(res.sgstAmount)).toBeCloseTo(
      Number(res.taxAmount),
      2
    );
  });

  it("computes inter-state tax-exclusive order with IGST (06 -> 07)", () => {
    const res = computeOrderTotals({
      items: [
        { quantity: 1, unitPrice: "1000.00", gstRatePercent: "18.00", taxInclusive: false },
      ],
      supplierStateCode: "06",
      placeOfSupplyStateCode: "07",
      deliveryCharges: "50.00",
      orderDiscount: "30.00",
    });

    expect(res.taxableAmount).toBe("1000.00");
    expect(res.cgstAmount).toBe("0.00");
    expect(res.sgstAmount).toBe("0.00");
    expect(res.igstAmount).toBe("180.00");
    expect(res.totalAmount).toBe("1200.00");
  });

  it("clamps balanceDue to 0.00 when advance equals total", () => {
    const res = computeOrderTotals({
      items: [{ quantity: 1, unitPrice: "100", gstRatePercent: "0", taxInclusive: true }],
      advanceAmount: "100",
    });
    expect(res.balanceDue).toBe("0.00");
  });

  it("rejects zero or negative quantity", () => {
    expect(() =>
      computeOrderTotals({
        items: [{ quantity: 0, unitPrice: "100", gstRatePercent: "5", taxInclusive: true }],
      })
    ).toThrow();
  });
});
