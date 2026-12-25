import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listCampaigns,
  listCoupons,
  listCouponRedemptions,
  getMarketingAnalytics,
} from "./repository";
export { calculateCouponDiscount, calculateCampaignRoi } from "./roi";
export { CampaignsClient } from "./components/CampaignsClient";
export { CouponsClient } from "./components/CouponsClient";
export { MarketingAnalyticsClient } from "./components/MarketingAnalyticsClient";
export type {
  CampaignType,
  CampaignChannel,
  CampaignStatus,
  DiscountType,
  CampaignRow,
  CouponRow,
  CouponRedemptionRow,
  CampaignRoiRow,
  MarketingAnalyticsData,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["marketing"]!;
export type { ModuleContract };
