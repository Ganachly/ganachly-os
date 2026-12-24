import { z } from "zod";

export const createCustomerSchema = z.object({
  fullName: z.string().trim().min(2, "Customer name is required.").max(120),
  phone: z.string().trim().max(20).optional().default(""),
  email: z.string().trim().email("Enter a valid email.").optional().or(z.literal("")),
  birthday: z.string().optional().or(z.literal("")),
  anniversary: z.string().optional().or(z.literal("")),
  source: z
    .enum(["walk_in", "website", "whatsapp", "instagram", "phone", "event", "referral", "other"])
    .default("walk_in"),
  preferences: z.string().trim().max(400).optional().default(""),
  dietaryNotes: z.string().trim().max(400).optional().default(""),
  marketingConsent: z.boolean().default(false),
  gstin: z.string().trim().max(15).optional().default(""),
  stateCode: z.string().trim().length(2).default("06"),
});

export const customerAddressSchema = z.object({
  customerId: z.string().uuid(),
  label: z.string().trim().min(1).max(40).default("Home"),
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2).max(80).default("Faridabad"),
  state: z.string().trim().min(2).max(80).default("Haryana"),
  stateCode: z.string().trim().length(2).default("06"),
  pincode: z.string().trim().max(10).optional().default(""),
});

export const customerNoteSchema = z.object({
  customerId: z.string().uuid(),
  note: z.string().trim().min(2).max(500),
});

export const adjustLoyaltySchema = z.object({
  customerId: z.string().uuid(),
  txType: z.enum(["earn", "redeem", "adjust", "expire"]),
  points: z.coerce.number().refine((v) => v !== 0 && Number.isFinite(v), {
    message: "Points must be non-zero.",
  }),
  reason: z.string().trim().min(2, "Provide a reason.").max(240),
});

export const createFeedbackSchema = z.object({
  customerId: z.string().uuid().optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(600).optional().default(""),
  channel: z.string().trim().default("walk_in"),
});
