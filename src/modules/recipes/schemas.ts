import { z } from "zod";

const numStr = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number.isFinite(Number(v)), {
    message: "Enter a valid number.",
  });

const posNumStr = numStr.refine((v) => Number(v) > 0, {
  message: "Must be greater than zero.",
});

const nonNegNumStr = numStr.refine((v) => Number(v) >= 0, {
  message: "Cannot be negative.",
});

export const recipeIngredientInputSchema = z.object({
  inventoryItemId: z.string().uuid("Select an ingredient."),
  quantity: posNumStr,
  unitId: z.string().uuid("Select a unit."),
  wastagePercent: nonNegNumStr.optional().default("0"),
  isPackaging: z.boolean().optional().default(false),
  notes: z.string().trim().max(200).optional().default(""),
});

export const createRecipeSchema = z.object({
  name: z.string().trim().min(2, "Recipe name is required.").max(120),
  code: z.string().trim().min(2, "Recipe code is required.").max(48),
  productId: z.string().uuid().optional().or(z.literal("")),
  description: z.string().trim().max(500).optional().default(""),
  versionLabel: z.string().trim().max(48).optional().default("v1.0"),
  yieldQty: posNumStr,
  yieldUnitId: z.string().uuid("Select a yield unit."),
  portionSize: z.string().trim().max(64).optional().default(""),
  instructions: z.string().trim().max(4000).optional().default(""),
  bakingTempC: nonNegNumStr.optional().or(z.literal("")),
  bakingDurationMinutes: z.coerce.number().int().min(0).max(1440).optional().nullable(),
  coolingTimeMinutes: z.coerce.number().int().min(0).max(1440).optional().nullable(),
  laborTimeMinutes: z.coerce.number().int().min(0).max(1440).optional().default(0),
  laborCostPerBatch: nonNegNumStr.optional().default("0"),
  packagingCostPerBatch: nonNegNumStr.optional().default("0"),
  overheadCostPerBatch: nonNegNumStr.optional().default("0"),
  shelfLifeHours: z.coerce.number().int().min(0).max(8760).optional().nullable(),
  storageInstructions: z.string().trim().max(300).optional().default(""),
  equipmentNotes: z.string().trim().max(300).optional().default(""),
  changeNotes: z.string().trim().max(300).optional().default("Initial recipe version"),
  ingredients: z
    .array(recipeIngredientInputSchema)
    .min(1, "Add at least one ingredient."),
});

export const createRecipeVersionSchema = createRecipeSchema
  .omit({ name: true, code: true, productId: true, description: true })
  .extend({
    recipeId: z.string().uuid(),
    setAsCurrent: z.boolean().optional().default(true),
  });

export const costOverrideSchema = z.object({
  recipeId: z.string().uuid(),
  recipeVersionId: z.string().uuid(),
  calculatedUnitCost: nonNegNumStr,
  overriddenUnitCost: nonNegNumStr,
  reason: z.string().trim().min(5, "Provide a clear reason (min 5 characters).").max(400),
});

export type CreateRecipeInput = z.infer<typeof createRecipeSchema>;
export type CreateRecipeVersionInput = z.infer<typeof createRecipeVersionSchema>;
export type CostOverrideInput = z.infer<typeof costOverrideSchema>;
