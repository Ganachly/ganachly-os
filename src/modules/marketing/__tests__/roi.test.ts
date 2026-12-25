import { describe, expect, it } from "vitest";
import { calculateCampaignRoi, calculateCouponDiscount } from "../roi";

describe("marketing calculations", () => {
  it("computes percentage coupon discount capped by maxDiscountAmount", () => {
    const res = calculateCouponDiscount({
      discountType: "percentage",
      discountValue: 20,
      orderAmount: 1000,
      minOrderAmount: 500,
      maxDiscountAmount: 150,
    });
    expect(res.eligible).toBe(true);
    expect(res.discountApplied).toBe("150.00");
    expect(res.finalAmount).toBe("850.00");
  });

  it("rejects coupon below minOrderAmount and caps flat discount at orderAmount", () => {
    const below = calculateCouponDiscount({
      discountType: "flat",
      discountValue: 100,
      orderAmount: 250,
      minOrderAmount: 500,
    });
    expect(below.eligible).toBe(false);
    expect(below.discountApplied).toBe("0.00");

    const capped = calculateCouponDiscount({
      discountType: "flat",
      discountValue: 500,
      orderAmount: 300,
    });
    expect(capped.eligible).toBe(true);
    expect(capped.discountApplied).toBe("300.00");
    expect(capped.finalAmount).toBe("0.00");
  });

  it("computes campaign ROI % and ROAS accurately", () => {
    const roi = calculateCampaignRoi({
      spend: 2000,
      revenue: 10000,
      discountGiven: 1000,
    });
    // net = 10000 - 1000 - 2000 = 7000; ROI = 350%; ROAS = 5.00
    expect(roi.netReturn).toBe("7000.00");
    expect(roi.roiPercent).toBe("350.00");
    expect(roi.roas).toBe("5.00");

    const zeroSpend = calculateCampaignRoi({ spend: 0, revenue: 500 });
    expect(zeroSpend.roiPercent).toBe("0.00");
    expect(zeroSpend.roas).toBe("0.00");
  });
});
