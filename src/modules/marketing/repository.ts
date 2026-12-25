import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, toDecimal } from "@/lib/decimal";
import { calculateCampaignRoi } from "./roi";
import type {
  CampaignRoiRow,
  CampaignRow,
  CouponRedemptionRow,
  CouponRow,
  MarketingAnalyticsData,
} from "./types";

export async function listCampaigns(businessId: string): Promise<CampaignRow[]> {
  const supabase = await createServerSupabaseClient();
  const [{ data: campaigns }, { data: redemptions }] = await Promise.all([
    supabase
      .from("campaigns")
      .select(
        "id, campaign_code, name, campaign_type, channel, status, start_date, end_date, budget_amount, actual_spend, target_segment, delivery_confirmed, notes"
      )
      .eq("business_id", businessId)
      .order("start_date", { ascending: false })
      .limit(100),
    supabase
      .from("coupon_redemptions")
      .select("campaign_id, order_amount")
      .eq("business_id", businessId)
      .not("campaign_id", "is", null),
  ]);

  const revMap = new Map<string, ReturnType<typeof toDecimal>>();
  const cntMap = new Map<string, number>();
  for (const r of redemptions ?? []) {
    if (!r.campaign_id) continue;
    revMap.set(
      r.campaign_id,
      (revMap.get(r.campaign_id) ?? toDecimal(0)).plus(toDecimal(r.order_amount))
    );
    cntMap.set(r.campaign_id, (cntMap.get(r.campaign_id) ?? 0) + 1);
  }

  return (campaigns ?? []).map((c) => ({
    id: c.id,
    campaignCode: c.campaign_code,
    name: c.name,
    campaignType: c.campaign_type as CampaignRow["campaignType"],
    channel: c.channel as CampaignRow["channel"],
    status: c.status as CampaignRow["status"],
    startDate: c.start_date,
    endDate: c.end_date,
    budgetAmount: roundMoney(c.budget_amount).toFixed(2),
    actualSpend: roundMoney(c.actual_spend).toFixed(2),
    targetSegment: c.target_segment,
    deliveryConfirmed: c.delivery_confirmed,
    notes: c.notes,
    attributedRevenue: roundMoney(revMap.get(c.id) ?? 0).toFixed(2),
    redemptionCount: cntMap.get(c.id) ?? 0,
  }));
}

export async function listCoupons(businessId: string): Promise<CouponRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("coupons")
    .select(
      "id, campaign_id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, per_customer_limit, times_used, valid_from, valid_until, is_active, campaigns!coupons_campaign_id_fkey(name)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(150);

  return (data ?? []).map((c) => {
    const camp = c.campaigns as { name: string } | null;
    return {
      id: c.id,
      campaignId: c.campaign_id,
      campaignName: camp?.name ?? "—",
      code: c.code,
      description: c.description,
      discountType: c.discount_type as CouponRow["discountType"],
      discountValue: roundMoney(c.discount_value).toFixed(2),
      minOrderAmount: roundMoney(c.min_order_amount).toFixed(2),
      maxDiscountAmount:
        c.max_discount_amount !== null
          ? roundMoney(c.max_discount_amount).toFixed(2)
          : null,
      usageLimit: c.usage_limit,
      perCustomerLimit: c.per_customer_limit,
      timesUsed: c.times_used,
      validFrom: c.valid_from,
      validUntil: c.valid_until,
      isActive: c.is_active,
    };
  });
}

export async function listCouponRedemptions(
  businessId: string
): Promise<CouponRedemptionRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("coupon_redemptions")
    .select(
      "id, order_amount, discount_applied, redeemed_at, coupons!coupon_redemptions_coupon_id_fkey(code), campaigns!coupon_redemptions_campaign_id_fkey(name)"
    )
    .eq("business_id", businessId)
    .order("redeemed_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((r) => ({
    id: r.id,
    couponCode: (r.coupons as { code: string } | null)?.code ?? "—",
    campaignName: (r.campaigns as { name: string } | null)?.name ?? "—",
    orderAmount: roundMoney(r.order_amount).toFixed(2),
    discountApplied: roundMoney(r.discount_applied).toFixed(2),
    redeemedAt: r.redeemed_at,
  }));
}

export async function getMarketingAnalytics(
  businessId: string
): Promise<MarketingAnalyticsData> {
  const supabase = await createServerSupabaseClient();
  const [{ data: campaigns }, { data: redemptions }] = await Promise.all([
    supabase
      .from("campaigns")
      .select("id, campaign_code, name, channel, status, actual_spend")
      .eq("business_id", businessId)
      .order("start_date", { ascending: false })
      .limit(100),
    supabase
      .from("coupon_redemptions")
      .select("campaign_id, order_amount, discount_applied")
      .eq("business_id", businessId),
  ]);

  const byCampaign = new Map<
    string,
    { revenue: ReturnType<typeof toDecimal>; discount: ReturnType<typeof toDecimal>; count: number }
  >();
  let totRev = toDecimal(0);
  let totDisc = toDecimal(0);
  let totCount = 0;

  for (const r of redemptions ?? []) {
    totRev = totRev.plus(r.order_amount);
    totDisc = totDisc.plus(r.discount_applied);
    totCount += 1;
    if (!r.campaign_id) continue;
    const prev = byCampaign.get(r.campaign_id) ?? {
      revenue: toDecimal(0),
      discount: toDecimal(0),
      count: 0,
    };
    prev.revenue = prev.revenue.plus(r.order_amount);
    prev.discount = prev.discount.plus(r.discount_applied);
    prev.count += 1;
    byCampaign.set(r.campaign_id, prev);
  }

  let totSpend = toDecimal(0);
  const rows: CampaignRoiRow[] = (campaigns ?? []).map((c) => {
    const agg = byCampaign.get(c.id) ?? {
      revenue: toDecimal(0),
      discount: toDecimal(0),
      count: 0,
    };
    totSpend = totSpend.plus(c.actual_spend);
    const roi = calculateCampaignRoi({
      spend: c.actual_spend,
      revenue: agg.revenue,
      discountGiven: agg.discount,
    });
    return {
      campaignId: c.id,
      campaignCode: c.campaign_code,
      name: c.name,
      channel: c.channel,
      status: c.status,
      spend: roundMoney(c.actual_spend).toFixed(2),
      revenue: roundMoney(agg.revenue).toFixed(2),
      discountGiven: roundMoney(agg.discount).toFixed(2),
      netReturn: roi.netReturn,
      roiPercent: roi.roiPercent,
      roas: roi.roas,
      redemptions: agg.count,
    };
  });

  const overall = calculateCampaignRoi({
    spend: totSpend,
    revenue: totRev,
    discountGiven: totDisc,
  });

  return {
    totalSpend: roundMoney(totSpend).toFixed(2),
    totalAttributedRevenue: roundMoney(totRev).toFixed(2),
    totalDiscountGiven: roundMoney(totDisc).toFixed(2),
    totalRedemptions: totCount,
    overallRoiPercent: overall.roiPercent,
    campaigns: rows,
  };
}
