export type CampaignType =
  | "seasonal"
  | "discount"
  | "referral"
  | "loyalty"
  | "event"
  | "social"
  | "whatsapp"
  | "email"
  | "other";

export type CampaignChannel =
  | "internal"
  | "whatsapp"
  | "instagram"
  | "email"
  | "sms"
  | "offline"
  | "other";

export type CampaignStatus =
  | "draft"
  | "scheduled"
  | "active"
  | "paused"
  | "completed"
  | "cancelled";

export type DiscountType = "percentage" | "flat";

export interface CampaignRow {
  id: string;
  campaignCode: string;
  name: string;
  campaignType: CampaignType;
  channel: CampaignChannel;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  budgetAmount: string;
  actualSpend: string;
  targetSegment: string;
  deliveryConfirmed: boolean;
  notes: string;
  attributedRevenue: string;
  redemptionCount: number;
}

export interface CouponRow {
  id: string;
  campaignId: string | null;
  campaignName: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: string;
  minOrderAmount: string;
  maxDiscountAmount: string | null;
  usageLimit: number | null;
  perCustomerLimit: number;
  timesUsed: number;
  validFrom: string | null;
  validUntil: string | null;
  isActive: boolean;
}

export interface CouponRedemptionRow {
  id: string;
  couponCode: string;
  campaignName: string;
  orderAmount: string;
  discountApplied: string;
  redeemedAt: string;
}

export interface CampaignRoiRow {
  campaignId: string;
  campaignCode: string;
  name: string;
  channel: string;
  status: string;
  spend: string;
  revenue: string;
  discountGiven: string;
  netReturn: string;
  roiPercent: string;
  roas: string;
  redemptions: number;
}

export interface MarketingAnalyticsData {
  totalSpend: string;
  totalAttributedRevenue: string;
  totalDiscountGiven: string;
  totalRedemptions: number;
  overallRoiPercent: string;
  campaigns: CampaignRoiRow[];
}
