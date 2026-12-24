export interface TaxRateRow {
  id: string;
  name: string;
  hsnSacCode: string;
  ratePercent: string;
  supplyCategory: "goods" | "services";
  effectiveFrom: string;
  effectiveTo: string | null;
  isDefault: boolean;
  isActive: boolean;
  notes: string;
}

export interface GstSalesLineRow {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  placeOfSupplyStateCode: string;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  totalTax: string;
  totalAmount: string;
}

export interface GstPurchaseLineRow {
  id: string;
  billNumber: string;
  supplierInvoiceNumber: string;
  invoiceDate: string;
  supplierName: string;
  supplierGstin: string;
  supplierStateCode: string;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  totalTax: string;
  totalAmount: string;
  itcEligibility: "eligible" | "ineligible" | "pending_review";
}

export interface GstHsnSummaryRow {
  hsnSacCode: string;
  ratePercent: string;
  taxableValue: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  totalTax: string;
}

export interface GstWorkingSummary {
  periodLabel: string;
  salesTaxable: string;
  outputCgst: string;
  outputSgst: string;
  outputIgst: string;
  totalOutputTax: string;
  eligibleItcCgst: string;
  eligibleItcSgst: string;
  eligibleItcIgst: string;
  totalEligibleItc: string;
  ineligibleItcTotal: string;
  pendingReviewItcTotal: string;
  netCgstPayable: string;
  netSgstPayable: string;
  netIgstPayable: string;
  netTotalPayable: string;
}
