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

export const supplierSchema = z.object({
  id: z.string().uuid().optional(),
  supplierCode: z.string().trim().min(2, "Code is required.").max(32),
  name: z.string().trim().min(2, "Supplier name is required.").max(120),
  contactPerson: z.string().trim().max(100).optional().default(""),
  phone: z.string().trim().max(24).optional().default(""),
  email: z.string().trim().email("Invalid email.").optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().default(""),
  city: z.string().trim().max(80).optional().default(""),
  state: z.string().trim().max(80).optional().default("Haryana"),
  stateCode: z.string().trim().length(2, "2-digit GST state code.").default("06"),
  gstin: z.string().trim().max(15).optional().default(""),
  paymentTermsDays: z.coerce.number().int().min(0).max(365).optional().default(0),
  notes: z.string().trim().max(400).optional().default(""),
  isActive: z.boolean().optional().default(true),
});

export const createPurchaseOrderSchema = z.object({
  supplierId: z.string().uuid("Select a supplier."),
  expectedDate: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(400).optional().default(""),
  items: z
    .array(
      z.object({
        inventoryItemId: z.string().uuid("Select an item."),
        unitId: z.string().uuid("Select a unit."),
        orderedQty: posNumStr,
        unitPrice: nonNegNumStr,
        gstRatePercent: nonNegNumStr.optional().default("0"),
      })
    )
    .min(1, "Add at least one item line."),
});

export const receiveGoodsSchema = z.object({
  supplierId: z.string().uuid("Select a supplier."),
  purchaseOrderId: z.string().uuid().optional().or(z.literal("")),
  receivedDate: z.string().trim().min(8),
  challanNumber: z.string().trim().max(64).optional().default(""),
  qcStatus: z.enum(["pending", "passed", "partial", "rejected"]).default("passed"),
  notes: z.string().trim().max(400).optional().default(""),
  idempotencyKey: z.string().trim().optional(),
  items: z
    .array(
      z.object({
        purchaseOrderItemId: z.string().uuid().optional().or(z.literal("")),
        inventoryItemId: z.string().uuid("Select an item."),
        unitId: z.string().uuid("Select a unit."),
        receivedQty: posNumStr,
        acceptedQty: nonNegNumStr,
        unitCost: nonNegNumStr,
        batchNumber: z.string().trim().max(64).optional().default(""),
        expiryDate: z.string().trim().optional().or(z.literal("")),
      })
    )
    .min(1, "Receive at least one line item."),
});

export const recordSupplierInvoiceSchema = z.object({
  supplierId: z.string().uuid("Select a supplier."),
  purchaseOrderId: z.string().uuid().optional().or(z.literal("")),
  supplierInvoiceNumber: z.string().trim().min(1, "Invoice number is required.").max(64),
  invoiceDate: z.string().trim().min(8),
  dueDate: z.string().trim().optional().or(z.literal("")),
  taxableAmount: posNumStr,
  taxAmount: nonNegNumStr.default("0"),
  itcEligibility: z.enum(["eligible", "ineligible", "pending_review"]).default("pending_review"),
  itcReason: z.string().trim().max(300).optional().default(""),
  autoPost: z.boolean().optional().default(true),
  notes: z.string().trim().max(400).optional().default(""),
  idempotencyKey: z.string().trim().optional(),
});

export const recordSupplierPaymentSchema = z.object({
  supplierId: z.string().uuid("Select a supplier."),
  supplierInvoiceId: z.string().uuid("Select a bill.").optional().or(z.literal("")),
  paymentDate: z.string().trim().min(8),
  amount: posNumStr,
  paymentMethod: z.enum(["cash", "upi", "bank_transfer", "card", "cheque", "other"]),
  referenceNumber: z.string().trim().max(64).optional().default(""),
  notes: z.string().trim().max(300).optional().default(""),
  idempotencyKey: z.string().trim().optional(),
});
