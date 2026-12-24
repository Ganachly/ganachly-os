import { z } from "zod";

export const posSaleSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  customerId: z.string().uuid().nullable().optional(),
  customerName: z.string().max(120).optional().default("Walk-in Customer"),
  posShiftId: z.string().uuid().nullable().optional(),
  discountAmount: z.string().optional().default("0"),
  createdAtISO: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.coerce.number().positive(),
        unitPrice: z.string().optional(),
        discountAmount: z.string().optional().default("0"),
      })
    )
    .min(1, "Cart cannot be empty."),
  payments: z
    .array(
      z.object({
        paymentMethod: z.enum([
          "cash",
          "upi",
          "card",
          "bank_transfer",
          "online_gateway",
          "other",
        ]),
        amount: z.coerce.number().positive(),
        referenceNumber: z.string().max(80).optional().default(""),
      })
    )
    .min(1, "Add at least one payment leg."),
});

export const openShiftSchema = z.object({
  openingCash: z.coerce.number().min(0, "Opening cash cannot be negative."),
  notes: z.string().max(240).optional().default(""),
});

export const closeShiftSchema = z.object({
  shiftId: z.string().uuid(),
  countedCash: z.coerce.number().min(0, "Counted cash cannot be negative."),
  notes: z.string().max(240).optional().default(""),
});
