import { z } from "zod";

const moneyString = z
  .string()
  .trim()
  .refine((v) => /^\d+(\.\d{1,2})?$/.test(v) && Number(v) >= 0, {
    message: "Enter a valid non-negative amount (max 2 decimals).",
  });

const rateString = z
  .string()
  .trim()
  .refine(
    (v) => /^\d+(\.\d{1,2})?$/.test(v) && Number(v) >= 0 && Number(v) <= 100,
    { message: "GST rate must be between 0 and 100." }
  );

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Category name is required.").max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens."),
  description: z.string().trim().max(240).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export const createProductSchema = z.object({
  categoryId: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Product name is required.").max(140),
  sku: z.string().trim().min(2, "SKU is required.").max(50),
  description: z.string().trim().max(600).optional().default(""),
  sellingPrice: moneyString,
  costPrice: moneyString.optional().default("0.00"),
  gstRatePercent: rateString.optional().default("5.00"),
  taxInclusive: z.boolean().default(true),
  hsnSacCode: z.string().trim().max(20).optional().default(""),
  unit: z.string().trim().min(1).max(20).default("pcs"),
  isAvailable: z.boolean().default(true),
  isEggless: z.boolean().default(true),
  isCustomizable: z.boolean().default(false),
  isSeasonal: z.boolean().default(false),
  isBundle: z.boolean().default(false),
  prepTimeMinutes: z.coerce.number().int().min(0).max(10080).default(0),
  status: z.enum(["active", "draft", "seasonal", "discontinued"]).default("active"),
});

export const updatePriceSchema = z.object({
  productId: z.string().uuid(),
  newPrice: moneyString,
  gstRatePercent: rateString,
  reason: z.string().trim().min(2, "Enter a reason for the price change.").max(240),
});

export const createVariantSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  sku: z.string().trim().min(2).max(50),
  priceOverride: z.string().trim().optional().default(""),
  weightGrams: z.string().trim().optional().default(""),
});

export const createAddonSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  price: moneyString,
});

export const addBundleItemSchema = z.object({
  bundleProductId: z.string().uuid(),
  componentProductId: z.string().uuid(),
  quantity: z
    .string()
    .trim()
    .refine((v) => /^\d+(\.\d{1,4})?$/.test(v) && Number(v) > 0, {
      message: "Quantity must be greater than zero.",
    }),
});
