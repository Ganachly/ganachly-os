import { describe, expect, it } from "vitest";
import {
  buildGstCsv,
  buildHsnSummary,
  computeGstWorkingSummary,
  sanitizeCsvCell,
} from "../calculations";

describe("Indian GST working report & CSV sanitization", () => {
  it("separates eligible vs ineligible vs pending ITC accurately", () => {
    const summary = computeGstWorkingSummary(
      [
        {
          id: "s1",
          invoiceNumber: "GAN-1",
          invoiceDate: "2026-12-01",
          customerName: "Walk-in",
          placeOfSupplyStateCode: "06",
          taxableAmount: "1000.00",
          cgstAmount: "90.00",
          sgstAmount: "90.00",
          igstAmount: "0.00",
          totalTax: "180.00",
          totalAmount: "1180.00",
        },
        {
          id: "s2",
          invoiceNumber: "GAN-2",
          invoiceDate: "2026-12-02",
          customerName: "Delhi Client",
          placeOfSupplyStateCode: "07",
          taxableAmount: "500.00",
          cgstAmount: "0.00",
          sgstAmount: "0.00",
          igstAmount: "90.00",
          totalTax: "90.00",
          totalAmount: "590.00",
        },
      ],
      [
        {
          id: "p1",
          billNumber: "BILL-1",
          supplierInvoiceNumber: "SUP-1",
          invoiceDate: "2026-12-01",
          supplierName: "Dairy",
          supplierGstin: "06AAA",
          supplierStateCode: "06",
          taxableAmount: "500.00",
          cgstAmount: "25.00",
          sgstAmount: "25.00",
          igstAmount: "0.00",
          totalTax: "50.00",
          totalAmount: "550.00",
          itcEligibility: "eligible",
        },
        {
          id: "p2",
          billNumber: "BILL-2",
          supplierInvoiceNumber: "SUP-2",
          invoiceDate: "2026-12-02",
          supplierName: "Personal",
          supplierGstin: "06BBB",
          supplierStateCode: "06",
          taxableAmount: "200.00",
          cgstAmount: "18.00",
          sgstAmount: "18.00",
          igstAmount: "0.00",
          totalTax: "36.00",
          totalAmount: "236.00",
          itcEligibility: "ineligible",
        },
      ]
    );

    expect(summary.totalOutputTax).toBe("270.00");
    expect(summary.totalEligibleItc).toBe("50.00");
    expect(summary.ineligibleItcTotal).toBe("36.00");
    expect(summary.netCgstPayable).toBe("65.00");
    expect(summary.netSgstPayable).toBe("65.00");
    expect(summary.netIgstPayable).toBe("90.00");
    expect(summary.netTotalPayable).toBe("220.00");
  });

  it("groups HSN summary lines accurately", () => {
    const hsn = buildHsnSummary([
      { hsnSacCode: "1905", ratePercent: 18, taxableAmount: 100, cgstAmount: 9, sgstAmount: 9, igstAmount: 0 },
      { hsnSacCode: "1905", ratePercent: 18, taxableAmount: 200, cgstAmount: 18, sgstAmount: 18, igstAmount: 0 },
    ]);
    expect(hsn).toHaveLength(1);
    expect(hsn[0]?.taxableValue).toBe("300.00");
    expect(hsn[0]?.totalTax).toBe("54.00");
  });

  it("sanitizes spreadsheet formula injection in CSV export cells", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(sanitizeCsvCell('Bakery, "Ltd"')).toBe('"Bakery, ""Ltd"""');
    const csv = buildGstCsv(["Name", "Val"], [["=1+1", "100.00"]]);
    expect(csv).toBe("Name,Val\r\n'=1+1,100.00");
  });
});
