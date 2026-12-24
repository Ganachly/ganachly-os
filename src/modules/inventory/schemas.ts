import { z } from "zod";

const numericString = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number.isFinite(Number(v)), {
    message: "Enter a valid number.",
  });

const positiveNumericString = numericString.refine((v) => Number(v) > 0, {
  message: "Must be greater than zero.",
});

const nonNegativeNumericString = numericString.refine((v) => Number(v) >= 0, {
  message: "Cannot be negative.",
});

export const inventoryCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Category name is required.").max(80),
  slug: z.string().trim().min(2, "Slug is required.").max(80),
  description: z.string().trim().max(300).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const inventoryItemSchema = z.object({
  id: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Item name is required.").max(120),
  sku: z.string().trim().min(2, "SKU is required.").max(48),
  itemType: z.enum([
    "raw_material",
    "dairy",
    "chocolate",
    "dry_ingredient",
    "fruit",
    "packaging",
    "consumable",
    "semi_finished",
    "finished_good",
  ]),
  baseUnitId: z.string().uuid("Select a base unit."),
  linkedProductId: z.string().uuid().optional().or(z.literal("")),
  reorderLevel: nonNegativeNumericString.optional().default("0"),
  minStock: nonNegativeNumericString.optional().default("0"),
  maxStock: nonNegativeNumericString.optional().or(z.literal("")),
  gstRatePercent: nonNegativeNumericString.optional().default("0"),
  storageLocation: z.string().trim().max(120).optional().default(""),
  trackBatches: z.boolean().optional().default(true),
  trackExpiry: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  notes: z.string().trim().max(500).optional().default(""),
});

export const postStockMovementSchema = z.object({
  inventoryItemId: z.string().uuid("Select an inventory item."),
  movementType: z.enum([
    "opening",
    "receipt",
    "issue",
    "adjustment_in",
    "adjustment_out",
    "return_in",
    "return_out",
    "wastage",
    "expiry_write_off",
  ]),
  quantity: positiveNumericString,
  unitId: z.string().uuid().optional().or(z.literal("")),
  unitCost: nonNegativeNumericString.optional().or(z.literal("")),
  batchId: z.string().uuid().optional().or(z.literal("")),
  batchNumber: z.string().trim().max(64).optional().default(""),
  manufacturingDate: z.string().trim().optional().or(z.literal("")),
  expiryDate: z.string().trim().optional().or(z.literal("")),
  reason: z.string().trim().max(300).optional().default(""),
  idempotencyKey: z.string().trim().min(4).max(120).optional(),
});

export const unitConversionSchema = z.object({
  inventoryItemId: z.string().uuid().optional().or(z.literal("")),
  fromUnitId: z.string().uuid("Select source unit."),
  toUnitId: z.string().uuid("Select target unit."),
  factor: positiveNumericString,
});

export type InventoryCategoryInput = z.infer<typeof inventoryCategorySchema>;
export type InventoryItemInput = z.infer<typeof inventoryItemSchema>;
export type PostStockMovementInput = z.infer<typeof postStockMovementSchema>;
export type UnitConversionInput = z.infer<typeof unitConversionSchema>;
