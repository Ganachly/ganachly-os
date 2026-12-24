import { z } from "zod";
import { ORDER_CHANNELS, ORDER_STATUSES } from "./types";

export const createOrderSchema = z.object({
  customerId: z.string().uuid().optional().or(z.literal("")),
  customerName: z.string().trim().max(120).optional().default(""),
  customerPhone: z.string().trim().max(20).optional().default(""),
  channel: z.enum(ORDER_CHANNELS).default("whatsapp"),
  orderStatus: z.enum(ORDER_STATUSES).default("confirmed"),
  fulfillmentType: z.enum(["counter", "pickup", "delivery", "event"]).default("pickup"),
  placeOfSupplyStateCode: z.string().length(2).default("06"),
  scheduledDate: z.string().optional().or(z.literal("")),
  scheduledTime: z.string().optional().or(z.literal("")),
  discountAmount: z.string().optional().default("0"),
  packagingCharges: z.string().optional().default("0"),
  deliveryCharges: z.string().optional().default("0"),
  advanceAmount: z.string().optional().default("0"),
  advanceMethod: z
    .enum(["cash", "upi", "card", "bank_transfer", "online_gateway", "other"])
    .default("upi"),
  specialInstructions: z.string().max(500).optional().default(""),
  internalNotes: z.string().max(500).optional().default(""),
  idempotencyKey: z.string().min(8).max(120),
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().optional().or(z.literal("")),
        quantity: z.coerce.number().positive(),
        unitPrice: z.string().optional(),
        discountAmount: z.string().optional().default("0"),
        customizationNotes: z.string().max(240).optional().default(""),
      })
    )
    .min(1, "Add at least one item."),
});

export const recordPaymentSchema = z.object({
  orderId: z.string().uuid(),
  amount: z.coerce.number().positive("Amount must be greater than zero."),
  paymentMethod: z.enum(["cash", "upi", "card", "bank_transfer", "online_gateway", "other"]),
  paymentType: z.enum(["advance", "balance", "pos_sale", "payment"]).default("balance"),
  referenceNumber: z.string().trim().max(80).optional().default(""),
  notes: z.string().trim().max(240).optional().default(""),
  idempotencyKey: z.string().min(8).max(120),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().uuid(),
  toStatus: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(240).optional().default(""),
});

export const refundOrderSchema = z.object({
  orderId: z.string().uuid(),
  amount: z.coerce.number().positive(),
  refundMethod: z.enum(["cash", "upi", "card", "bank_transfer", "store_credit", "other"]),
  reason: z.string().trim().min(2, "Provide a refund reason.").max(240),
  idempotencyKey: z.string().min(8).max(120),
});
