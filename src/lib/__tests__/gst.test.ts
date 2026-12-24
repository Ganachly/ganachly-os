import { describe, expect, it } from "vitest";
import { calculateGST } from "@/lib/gst";

describe("calculateGST", () => {
  it("splits intra-state Haryana (06) supply into CGST and SGST", () => {
    const res = calculateGST({
      amount: "1000",
      ratePercent: "18",
      supplierStateCode: "06",
      placeOfSupplyStateCode: "06",
    });

    expect(res.supplyType).toBe("intra_state");
    expect(res.taxableValue).toBe("1000.00");
    expect(res.cgstAmount).toBe("90.00");
    expect(res.sgstAmount).toBe("90.00");
    expect(res.igstAmount).toBe("0.00");
    expect(res.totalTax).toBe("180.00");
    expect(res.grossAmount).toBe("1180.00");
  });

  it("applies IGST for inter-state supplies (Haryana 06 -> Delhi 07)", () => {
    const res = calculateGST({
      amount: "500",
      ratePercent: "12",
      supplierStateCode: "06",
      placeOfSupplyStateCode: "07",
    });

    expect(res.supplyType).toBe("inter_state");
    expect(res.cgstAmount).toBe("0.00");
    expect(res.sgstAmount).toBe("0.00");
    expect(res.igstAmount).toBe("60.00");
    expect(res.grossAmount).toBe("560.00");
  });

  it("extracts tax accurately when priceIncludesTax is true", () => {
    const res = calculateGST({
      amount: "1180",
      ratePercent: "18",
      supplierStateCode: "06",
      placeOfSupplyStateCode: "06",
      priceIncludesTax: true,
    });

    expect(res.taxableValue).toBe("1000.00");
    expect(res.totalTax).toBe("180.00");
    expect(res.grossAmount).toBe("1180.00");
  });

  it("preserves exact odd-paisa total across CGST + SGST", () => {
    const res = calculateGST({
      amount: "100.01",
      ratePercent: "5",
      supplierStateCode: "06",
      placeOfSupplyStateCode: "06",
    });

    const sum =
      Math.round(Number(res.cgstAmount) * 100) +
      Math.round(Number(res.sgstAmount) * 100);
    expect(sum).toBe(Math.round(Number(res.totalTax) * 100));
  });

  it("rejects negative amounts and out-of-range rates", () => {
    expect(() => calculateGST({ amount: "-10", ratePercent: "5" })).toThrow();
    expect(() => calculateGST({ amount: "100", ratePercent: "105" })).toThrow();
  });
});
