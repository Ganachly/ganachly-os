import { z } from "zod";

const numStr = z
  .string()
  .trim()
  .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number.isFinite(Number(v)), {
    message: "Enter a valid number.",
  });

const posNumStr = numStr.refine((v) => Number(v) > 0, "Must be greater than zero.");
const nonNegNumStr = numStr.refine((v) => Number(v) >= 0, "Cannot be negative.");

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(2, "Code required.").max(32),
  name: z.string().trim().min(2, "Event name required.").max(120),
  venue: z.string().trim().max(150).optional().default(""),
  stallNumber: z.string().trim().max(40).optional().default(""),
  startDate: z.string().trim().min(8),
  endDate: z.string().trim().min(8),
  budgetAmount: nonNegNumStr.optional().default("0"),
  notes: z.string().trim().max(500).optional().default(""),
});

export const eventExpenseSchema = z.object({
  eventId: z.string().uuid(),
  expenseType: z.enum([
    "rent",
    "transport",
    "staff",
    "electricity",
    "setup",
    "packaging",
    "marketing",
    "misc",
  ]),
  expenseDate: z.string().trim().min(8),
  vendorName: z.string().trim().max(120).optional().default(""),
  amount: posNumStr,
  paymentMethod: z.enum(["cash", "upi", "bank_transfer", "card", "cheque", "other"]).default("upi"),
  description: z.string().trim().max(300).optional().default(""),
});

export const transferEventStockSchema = z.object({
  eventId: z.string().uuid("Select an event."),
  inventoryItemId: z.string().uuid("Select an inventory item."),
  quantity: posNumStr,
  sellingPrice: nonNegNumStr.optional().default("0"),
  idempotencyKey: z.string().trim().optional(),
});

export const eventSaleSchema = z.object({
  eventId: z.string().uuid(),
  saleDate: z.string().trim().min(8),
  itemLabel: z.string().trim().min(1, "Item label required.").max(120),
  quantity: posNumStr,
  unitPrice: nonNegNumStr,
  paymentMethod: z.enum(["cash", "upi", "card", "other"]).default("upi"),
  referenceNumber: z.string().trim().max(64).optional().default(""),
});

export const settleEventSchema = z.object({
  eventId: z.string().uuid(),
  actualCashCounted: nonNegNumStr.default("0"),
  actualUpiReceived: nonNegNumStr.default("0"),
  notes: z.string().trim().max(400).optional().default(""),
  transfers: z
    .array(
      z.object({
        transferId: z.string().uuid(),
        soldQty: nonNegNumStr,
        returnedQty: nonNegNumStr,
        wastedQty: nonNegNumStr,
      })
    )
    .default([]),
});
