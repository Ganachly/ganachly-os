import { roundMoney, toDecimal, type NumericInput } from "@/lib/decimal";
import type { DepreciationMethod } from "./types";

export interface MonthlyDepreciationInput {
  method: DepreciationMethod;
  purchasePrice: NumericInput;
  salvageValue: NumericInput;
  accumulatedDepreciation: NumericInput;
  usefulLifeMonths: number;
  annualDepreciationRate: NumericInput;
}

export interface MonthlyDepreciationResult {
  openingBookValue: string;
  depreciationAmount: string;
  closingBookValue: string;
}

/**
 * Pure decimal-safe monthly depreciation calculator mirroring
 * public.rpc_post_asset_depreciation. Supports Straight-Line (SLM)
 * and Written-Down Value (WDV) with salvage value floor enforcement.
 */
export function calculateMonthlyDepreciation(
  input: MonthlyDepreciationInput
): MonthlyDepreciationResult {
  const purchase = toDecimal(input.purchasePrice);
  const salvage = toDecimal(input.salvageValue);
  const accDep = toDecimal(input.accumulatedDepreciation);
  const openingRaw = purchase.minus(accDep);
  const openingBV = roundMoney(openingRaw.lessThan(0) ? 0 : openingRaw);

  if (input.method === "none") {
    return {
      openingBookValue: openingBV.toFixed(2),
      depreciationAmount: "0.00",
      closingBookValue: openingBV.toFixed(2),
    };
  }

  const depreciableRaw = openingBV.minus(salvage);
  const depreciable = roundMoney(depreciableRaw.lessThan(0) ? 0 : depreciableRaw);

  if (depreciable.lessThanOrEqualTo(0)) {
    return {
      openingBookValue: openingBV.toFixed(2),
      depreciationAmount: "0.00",
      closingBookValue: openingBV.toFixed(2),
    };
  }

  let depRaw = toDecimal(0);
  if (input.method === "straight_line") {
    if (input.usefulLifeMonths <= 0) {
      throw new Error("Useful life months must be greater than zero.");
    }
    const base = purchase.minus(salvage);
    depRaw = (base.lessThan(0) ? toDecimal(0) : base).dividedBy(input.usefulLifeMonths);
  } else {
    const rate = toDecimal(input.annualDepreciationRate);
    depRaw = openingBV.times(rate.dividedBy(100)).dividedBy(12);
  }

  const roundedDep = roundMoney(depRaw);
  const depreciationAmount = roundedDep.greaterThan(depreciable) ? depreciable : roundedDep;
  const closingBV = roundMoney(openingBV.minus(depreciationAmount));

  return {
    openingBookValue: openingBV.toFixed(2),
    depreciationAmount: depreciationAmount.toFixed(2),
    closingBookValue: closingBV.toFixed(2),
  };
}
