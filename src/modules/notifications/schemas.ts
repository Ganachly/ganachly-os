import { z } from "zod";

export const markReadSchema = z.object({
  id: z.string().uuid(),
});

export const savePreferenceSchema = z.object({
  category: z.enum([
    "order",
    "payment",
    "inventory",
    "expiry",
    "production",
    "purchase",
    "maintenance",
    "employee",
    "system",
  ]),
  inAppEnabled: z.boolean(),
});
