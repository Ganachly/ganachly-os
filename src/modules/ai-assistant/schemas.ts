import { z } from "zod";

export const aiQuerySchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(3, "Ask a question of at least 3 characters.")
    .max(600, "Keep your question under 600 characters."),
  range: z
    .enum(["today", "yesterday", "this_week", "this_month", "prev_month", "fy", "custom"])
    .default("this_month"),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
});

export type AiQueryInput = z.infer<typeof aiQuerySchema>;
