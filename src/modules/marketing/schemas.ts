import { z } from "zod";

const numStr = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number.isFinite(Number(v)), {
    message: "Enter a valid number.",
  });

const nonNegNumStr = numStr.refine((v) => Number(v) >= 0, "Cannot be negative.");
const posNumStr = numStr.refine((v) => Number(v) > 0, "Must be greater than zero.");

export const saveCampaignSchema = z.object({
  id: z.string().uuid().optional(),
  campaignCode: z.string().trim().min(2, "Code required.").max(32),
  name: z.string().trim().min(2, "Campaign name required.").max(120),
  campaignType: z
    .enum(["seasonal", "discount", "referral", "loyalty", "event", "social", "whatsapp", "email", "other"])
    .default("seasonal"),
  channel: z
    .enum(["internal", "whatsapp", "instagram", "email", "sms", "offline", "other"])
    .default("internal"),
  status: z
    .enum(["draft", "scheduled", "active", "paused", "completed", "cancelled"])
    .default("draft"),
  startDate: z.string().trim().min(8),
  endDate: z.string().trim().min(8),
  budgetAmount: nonNegNumStr.default("0"),
  actualSpend: nonNegNumStr.default("0"),
  targetSegment: z.string().trim().max(120).optional().default(""),
  notes: z.string().trim().max(500).optional().default(""),
});

export const saveCouponSchema = z.object({
  id: z.string().uuid().optional(),
  campaignId: z.string().uuid().optional().nullable(),
  code: z.string().trim().min(2, "Code required.").max(32),
  description: z.string().trim().max(240).optional().default(""),
  discountType: z.enum(["percentage", "flat"]).default("percentage"),
  discountValue: posNumStr,
  minOrderAmount: nonNegNumStr.default("0"),
  maxDiscountAmount: nonNegNumStr.optional().nullable(),
  usageLimit: z.number().int().min(1).optional().nullable(),
  perCustomerLimit: z.number().int().min(1).default(1),
  validFrom: z.string().trim().optional().nullable(),
  validUntil: z.string().trim().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const redeemCouponSchema = z.object({
  code: z.string().trim().min(2, "Coupon code required.").max(32),
  orderAmount: nonNegNumStr,
  orderId: z.string().uuid().optional().nullable(),
  customerId: z.string().uuid().optional().nullable(),
});
