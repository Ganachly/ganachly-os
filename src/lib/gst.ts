import Decimal from "decimal.js";
import { roundMoney, toDecimal, type NumericInput } from "@/lib/decimal";

export const INDIAN_STATE_CODES = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
} as const;

export type IndianStateCode = keyof typeof INDIAN_STATE_CODES;

export const DEFAULT_SUPPLIER_STATE_CODE: IndianStateCode = "06"; // Haryana (Faridabad)

export type GSTSupplyType = "intra_state" | "inter_state";

export interface GSTCalculationInput {
  amount: NumericInput;
  ratePercent: NumericInput;
  supplierStateCode?: IndianStateCode;
  placeOfSupplyStateCode?: IndianStateCode;
  priceIncludesTax?: boolean;
}

export interface GSTBreakdown {
  supplyType: GSTSupplyType;
  taxableValue: string;
  ratePercent: string;
  cgstRatePercent: string;
  sgstRatePercent: string;
  igstRatePercent: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  totalTax: string;
  grossAmount: string;
}

export function calculateGST(input: GSTCalculationInput): GSTBreakdown {
  const amount = toDecimal(input.amount);
  const rate = toDecimal(input.ratePercent);

  if (amount.isNegative()) {
    throw new Error("GST base amount cannot be negative.");
  }
  if (rate.isNegative() || rate.greaterThan(100)) {
    throw new Error("GST rate percent must be between 0 and 100.");
  }

  const supplierState = input.supplierStateCode ?? DEFAULT_SUPPLIER_STATE_CODE;
  const placeOfSupply = input.placeOfSupplyStateCode ?? supplierState;
  const supplyType: GSTSupplyType =
    supplierState === placeOfSupply ? "intra_state" : "inter_state";

  const hundred = new Decimal(100);
  let taxable: Decimal;
  let totalTax: Decimal;
  let gross: Decimal;

  if (input.priceIncludesTax) {
    gross = roundMoney(amount);
    const divisor = new Decimal(1).plus(rate.dividedBy(hundred));
    taxable = roundMoney(gross.dividedBy(divisor));
    totalTax = roundMoney(gross.minus(taxable));
  } else {
    taxable = roundMoney(amount);
    totalTax = roundMoney(taxable.times(rate).dividedBy(hundred));
    gross = roundMoney(taxable.plus(totalTax));
  }

  if (supplyType === "intra_state") {
    const halfRate = rate.dividedBy(2);
    const cgst = roundMoney(totalTax.dividedBy(2));
    // Assign any odd paisa remainder to SGST so CGST + SGST === totalTax exactly.
    const sgst = roundMoney(totalTax.minus(cgst));
    return {
      supplyType,
      taxableValue: taxable.toFixed(2),
      ratePercent: rate.toFixed(2),
      cgstRatePercent: halfRate.toFixed(2),
      sgstRatePercent: halfRate.toFixed(2),
      igstRatePercent: "0.00",
      cgstAmount: cgst.toFixed(2),
      sgstAmount: sgst.toFixed(2),
      igstAmount: "0.00",
      totalTax: totalTax.toFixed(2),
      grossAmount: gross.toFixed(2),
    };
  }

  return {
    supplyType,
    taxableValue: taxable.toFixed(2),
    ratePercent: rate.toFixed(2),
    cgstRatePercent: "0.00",
    sgstRatePercent: "0.00",
    igstRatePercent: rate.toFixed(2),
    cgstAmount: "0.00",
    sgstAmount: "0.00",
    igstAmount: totalTax.toFixed(2),
    totalTax: totalTax.toFixed(2),
    grossAmount: gross.toFixed(2),
  };
}
