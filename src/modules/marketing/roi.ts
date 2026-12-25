import { roundMoney, toDecimal, type NumericInput } from "@/lib/decimal";
import type { DiscountType } from "./types";

export interface CouponDiscountInput {
  discountType: DiscountType;
  discountValue: NumericInput;
  orderAmount: NumericInput;
  minOrderAmount?: NumericInput;
  maxDiscountAmount?: NumericInput | null;
}

export interface CouponDiscountResult {
  eligible: boolean;
  reason?: string;
  discountApplied: string;
  finalAmount: string;
}

export function calculateCouponDiscount(
  input: CouponDiscountInput
): CouponDiscountResult {
  const orderAmt = roundMoney(input.orderAmount);
  const minAmt = roundMoney(input.minOrderAmount ?? 0);
  const value = toDecimal(input.discountValue);

  if (orderAmt.lessThan(minAmt)) {
    return {
      eligible: false,
      reason: `Minimum order amount is ₹${minAmt.toFixed(2)}.`,
      discountApplied: "0.00",
      finalAmount: orderAmt.toFixed(2),
    };
  }

  let rawDiscount =
    input.discountType === "percentage"
      ? orderAmt.times(value.dividedBy(100))
      : value;

  if (
    input.discountType === "percentage" &&
    input.maxDiscountAmount !== null &&
    input.maxDiscountAmount !== undefined
  ) {
    const cap = toDecimal(input.maxDiscountAmount);
    if (rawDiscount.greaterThan(cap)) rawDiscount = cap;
  }

  if (rawDiscount.greaterThan(orderAmt)) rawDiscount = orderAmt;
  if (rawDiscount.lessThan(0)) rawDiscount = toDecimal(0);

  const discountApplied = roundMoney(rawDiscount);
  const finalAmount = roundMoney(orderAmt.minus(discountApplied));

  return {
    eligible: true,
    discountApplied: discountApplied.toFixed(2),
    finalAmount: finalAmount.toFixed(2),
  };
}

export interface CampaignRoiCalcInput {
  spend: NumericInput;
  revenue: NumericInput;
  discountGiven?: NumericInput;
}

export interface CampaignRoiCalcResult {
  netReturn: string;
  roiPercent: string;
  roas: string;
}

/**
 * Computes net return = revenue - discountGiven - spend,
 * ROI % = (netReturn / spend) * 100 (0.00 when spend is 0),
 * ROAS = revenue / spend (0.00 when spend is 0).
 */
export function calculateCampaignRoi(
  input: CampaignRoiCalcInput
): CampaignRoiCalcResult {
  const spend = roundMoney(input.spend);
  const revenue = roundMoney(input.revenue);
  const discount = roundMoney(input.discountGiven ?? 0);
  const netReturn = roundMoney(revenue.minus(discount).minus(spend));

  if (spend.lessThanOrEqualTo(0)) {
    return {
      netReturn: netReturn.toFixed(2),
      roiPercent: "0.00",
      roas: "0.00",
    };
  }

  const roiPercent = roundMoney(netReturn.dividedBy(spend).times(100));
  const roas = roundMoney(revenue.dividedBy(spend));

  return {
    netReturn: netReturn.toFixed(2),
    roiPercent: roiPercent.toFixed(2),
    roas: roas.toFixed(2),
  };
}
