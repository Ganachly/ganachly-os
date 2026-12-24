import { roundMoney, toDecimal } from "@/lib/decimal";
import type {
  GstHsnSummaryRow,
  GstPurchaseLineRow,
  GstSalesLineRow,
  GstWorkingSummary,
} from "./types";

export function computeGstWorkingSummary(
  sales: readonly GstSalesLineRow[],
  purchases: readonly GstPurchaseLineRow[],
  periodLabel = "All Periods"
): GstWorkingSummary {
  let salesTaxable = toDecimal(0);
  let outCgst = toDecimal(0);
  let outSgst = toDecimal(0);
  let outIgst = toDecimal(0);

  for (const s of sales) {
    salesTaxable = salesTaxable.plus(s.taxableAmount);
    outCgst = outCgst.plus(s.cgstAmount);
    outSgst = outSgst.plus(s.sgstAmount);
    outIgst = outIgst.plus(s.igstAmount);
  }

  let eligCgst = toDecimal(0);
  let eligSgst = toDecimal(0);
  let eligIgst = toDecimal(0);
  let ineligible = toDecimal(0);
  let pending = toDecimal(0);

  for (const p of purchases) {
    const pTax = toDecimal(p.cgstAmount).plus(p.sgstAmount).plus(p.igstAmount);
    if (p.itcEligibility === "eligible") {
      eligCgst = eligCgst.plus(p.cgstAmount);
      eligSgst = eligSgst.plus(p.sgstAmount);
      eligIgst = eligIgst.plus(p.igstAmount);
    } else if (p.itcEligibility === "ineligible") {
      ineligible = ineligible.plus(pTax);
    } else {
      pending = pending.plus(pTax);
    }
  }

  const totalOutput = roundMoney(outCgst.plus(outSgst).plus(outIgst));
  const totalEligible = roundMoney(eligCgst.plus(eligSgst).plus(eligIgst));
  const netCgst = roundMoney(outCgst.minus(eligCgst));
  const netSgst = roundMoney(outSgst.minus(eligSgst));
  const netIgst = roundMoney(outIgst.minus(eligIgst));
  const netTotal = roundMoney(
    (netCgst.isPositive() ? netCgst : toDecimal(0))
      .plus(netSgst.isPositive() ? netSgst : toDecimal(0))
      .plus(netIgst.isPositive() ? netIgst : toDecimal(0))
  );

  return {
    periodLabel,
    salesTaxable: roundMoney(salesTaxable).toFixed(2),
    outputCgst: roundMoney(outCgst).toFixed(2),
    outputSgst: roundMoney(outSgst).toFixed(2),
    outputIgst: roundMoney(outIgst).toFixed(2),
    totalOutputTax: totalOutput.toFixed(2),
    eligibleItcCgst: roundMoney(eligCgst).toFixed(2),
    eligibleItcSgst: roundMoney(eligSgst).toFixed(2),
    eligibleItcIgst: roundMoney(eligIgst).toFixed(2),
    totalEligibleItc: totalEligible.toFixed(2),
    ineligibleItcTotal: roundMoney(ineligible).toFixed(2),
    pendingReviewItcTotal: roundMoney(pending).toFixed(2),
    netCgstPayable: netCgst.toFixed(2),
    netSgstPayable: netSgst.toFixed(2),
    netIgstPayable: netIgst.toFixed(2),
    netTotalPayable: netTotal.toFixed(2),
  };
}

export function buildHsnSummary(
  items: readonly {
    hsnSacCode: string;
    ratePercent: string | number;
    taxableAmount: string | number;
    cgstAmount: string | number;
    sgstAmount: string | number;
    igstAmount: string | number;
  }[]
): GstHsnSummaryRow[] {
  const map = new Map<
    string,
    {
      hsn: string;
      rate: string;
      taxable: ReturnType<typeof toDecimal>;
      cgst: ReturnType<typeof toDecimal>;
      sgst: ReturnType<typeof toDecimal>;
      igst: ReturnType<typeof toDecimal>;
    }
  >();

  for (const it of items) {
    const hsn = (it.hsnSacCode || "UNSPECIFIED").trim();
    const rate = roundMoney(it.ratePercent).toFixed(2);
    const key = `${hsn}|${rate}`;
    const entry = map.get(key) ?? {
      hsn,
      rate,
      taxable: toDecimal(0),
      cgst: toDecimal(0),
      sgst: toDecimal(0),
      igst: toDecimal(0),
    };
    entry.taxable = entry.taxable.plus(it.taxableAmount);
    entry.cgst = entry.cgst.plus(it.cgstAmount);
    entry.sgst = entry.sgst.plus(it.sgstAmount);
    entry.igst = entry.igst.plus(it.igstAmount);
    map.set(key, entry);
  }

  return Array.from(map.values()).map((e) => ({
    hsnSacCode: e.hsn,
    ratePercent: e.rate,
    taxableValue: roundMoney(e.taxable).toFixed(2),
    cgstAmount: roundMoney(e.cgst).toFixed(2),
    sgstAmount: roundMoney(e.sgst).toFixed(2),
    igstAmount: roundMoney(e.igst).toFixed(2),
    totalTax: roundMoney(e.cgst.plus(e.sgst).plus(e.igst)).toFixed(2),
  }));
}

/**
 * Neutralises spreadsheet formula injection (=, +, -, @, \t, \r) before RFC-4180 quoting.
 */
export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildGstCsv(
  headers: readonly string[],
  rows: readonly (readonly unknown[])[]
): string {
  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((r) => r.map(sanitizeCsvCell).join(",")),
  ];
  return lines.join("\r\n");
}
