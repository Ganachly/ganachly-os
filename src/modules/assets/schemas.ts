import { z } from "zod";

const numStr = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number.isFinite(Number(v)), {
    message: "Enter a valid number.",
  });

const nonNegNumStr = numStr.refine((v) => Number(v) >= 0, "Cannot be negative.");

export const saveAssetSchema = z.object({
  id: z.string().uuid().optional(),
  assetCode: z.string().trim().min(2, "Code required.").max(32),
  name: z.string().trim().min(2, "Asset name required.").max(120),
  assetCategory: z
    .enum([
      "oven",
      "mixer",
      "refrigeration",
      "display",
      "furniture",
      "pos_hardware",
      "vehicle",
      "kitchen_equipment",
      "other",
    ])
    .default("kitchen_equipment"),
  brandModel: z.string().trim().max(120).optional().default(""),
  serialNumber: z.string().trim().max(80).optional().default(""),
  purchaseDate: z.string().trim().min(8),
  purchasePrice: nonNegNumStr.default("0"),
  warrantyExpiryDate: z.string().trim().optional().nullable(),
  condition: z
    .enum(["excellent", "good", "fair", "needs_repair", "disposed"])
    .default("good"),
  status: z
    .enum(["active", "under_maintenance", "retired", "disposed"])
    .default("active"),
  depreciationMethod: z
    .enum(["straight_line", "wdv", "none"])
    .default("straight_line"),
  usefulLifeMonths: z.number().int().min(1).max(600).default(60),
  salvageValue: nonNegNumStr.default("0"),
  annualDepreciationRate: z.number().min(0).max(100).default(15),
  maintenanceIntervalDays: z.number().int().min(1).max(3650).optional().nullable(),
  nextMaintenanceDate: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(500).optional().default(""),
});

export const createMaintenanceSchema = z.object({
  assetId: z.string().uuid("Select an asset."),
  maintenanceType: z
    .enum(["preventive", "repair", "calibration", "cleaning", "warranty_service"])
    .default("preventive"),
  scheduledDate: z.string().trim().min(8),
  completedDate: z.string().trim().optional().nullable(),
  vendorName: z.string().trim().max(120).optional().default(""),
  technicianName: z.string().trim().max(120).optional().default(""),
  cost: nonNegNumStr.default("0"),
  status: z
    .enum(["scheduled", "in_progress", "completed", "cancelled"])
    .default("scheduled"),
  nextDueDate: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(400).optional().default(""),
});

export const updateMaintenanceStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["scheduled", "in_progress", "completed", "cancelled"]),
  completedDate: z.string().trim().optional().nullable(),
});

export const postDepreciationSchema = z.object({
  assetId: z.string().uuid("Select an asset."),
  periodYear: z.number().int().min(2020).max(2100),
  periodMonth: z.number().int().min(1).max(12),
});
