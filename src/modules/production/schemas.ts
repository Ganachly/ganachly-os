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

export const createProductionPlanSchema = z.object({
  planDate: z.string().trim().min(8, "Select a plan date."),
  shiftLabel: z.string().trim().min(2).max(40).default("Morning"),
  notes: z.string().trim().max(400).optional().default(""),
});

export const createProductionBatchSchema = z.object({
  planId: z.string().uuid().optional().or(z.literal("")),
  recipeId: z.string().uuid("Select a recipe."),
  finishedItemId: z.string().uuid().optional().or(z.literal("")),
  scaleFactor: posNumStr.default("1"),
  reserveIngredients: z.boolean().optional().default(true),
  scheduledDate: z.string().trim().min(8, "Select a scheduled date."),
  notes: z.string().trim().max(400).optional().default(""),
  idempotencyKey: z.string().trim().optional(),
});

export const completeProductionBatchSchema = z.object({
  productionBatchId: z.string().uuid(),
  actualOutputQty: posNumStr,
  rejectedQty: nonNegNumStr.optional().default("0"),
  finishedExpiryDate: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(400).optional().default(""),
});

export const updateBatchStatusSchema = z.object({
  batchId: z.string().uuid(),
  status: z.enum([
    "planned",
    "approved",
    "ingredients_reserved",
    "in_progress",
    "quality_check",
    "rejected",
    "cancelled",
  ]),
});

export const updateTaskStatusSchema = z.object({
  taskId: z.string().uuid(),
  status: z.enum(["pending", "in_progress", "completed", "skipped"]),
});

export const qualityCheckSchema = z.object({
  productionBatchId: z.string().uuid("Select a production batch."),
  checkStatus: z.enum(["pass", "fail", "conditional"]),
  appearanceScore: z.coerce.number().int().min(1).max(5).optional().nullable(),
  tasteScore: z.coerce.number().int().min(1).max(5).optional().nullable(),
  textureScore: z.coerce.number().int().min(1).max(5).optional().nullable(),
  weightCheckOk: z.boolean().optional().default(true),
  tempCheckOk: z.boolean().optional().default(true),
  notes: z.string().trim().max(500).optional().default(""),
});

export const recordWastageSchema = z.object({
  inventoryItemId: z.string().uuid("Select an inventory item."),
  productionBatchId: z.string().uuid().optional().or(z.literal("")),
  wastageType: z.enum([
    "spoilage",
    "expiry",
    "burnt",
    "damaged",
    "quality_reject",
    "handling_loss",
    "other",
  ]),
  quantity: posNumStr,
  unitId: z.string().uuid().optional().or(z.literal("")),
  reason: z.string().trim().min(3, "Provide a reason for wastage.").max(400),
  idempotencyKey: z.string().trim().optional(),
});
