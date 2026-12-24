import { z } from "zod";

export const taxRateSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Name is required.").max(100),
  hsnSacCode: z.string().trim().max(16).optional().default(""),
  ratePercent: z
    .string()
    .trim()
    .refine(
      (v) => v !== "" && !Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 100,
      "Rate must be between 0 and 100."
    ),
  supplyCategory: z.enum(["goods", "services"]).default("goods"),
  effectiveFrom: z.string().trim().min(8),
  isDefault: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  notes: z.string().trim().max(300).optional().default(""),
});

export const updateItcEligibilitySchema = z.object({
  supplierInvoiceId: z.string().uuid(),
  itcEligibility: z.enum(["eligible", "ineligible", "pending_review"]),
  itcReason: z.string().trim().max(300).optional().default(""),
});
