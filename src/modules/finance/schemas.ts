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

export const accountSchema = z.object({
  code: z.string().trim().min(3, "Code required.").max(16),
  name: z.string().trim().min(2, "Account name required.").max(100),
  accountType: z.enum([
    "asset",
    "liability",
    "equity",
    "revenue",
    "cogs",
    "expense",
    "other_income",
    "tax",
  ]),
  normalBalance: z.enum(["debit", "credit"]),
  description: z.string().trim().max(300).optional().default(""),
});

export const postJournalSchema = z.object({
  entryDate: z.string().trim().min(8),
  referenceNumber: z.string().trim().max(64).optional().default(""),
  narration: z.string().trim().min(3, "Provide a clear narration.").max(300),
  idempotencyKey: z.string().trim().optional(),
  lines: z
    .array(
      z.object({
        accountId: z.string().uuid("Select an account."),
        description: z.string().trim().max(200).optional().default(""),
        debitAmount: nonNegNumStr.default("0"),
        creditAmount: nonNegNumStr.default("0"),
      })
    )
    .min(2, "A double-entry journal requires at least 2 lines."),
});

export const reverseJournalSchema = z.object({
  journalEntryId: z.string().uuid(),
  reason: z.string().trim().min(5, "Audit reason required (min 5 chars).").max(400),
});

export const recordExpenseSchema = z.object({
  categoryId: z.string().uuid("Select a category."),
  expenseDate: z.string().trim().min(8),
  vendorName: z.string().trim().max(120).optional().default(""),
  vendorGstin: z.string().trim().max(15).optional().default(""),
  invoiceNumber: z.string().trim().max(64).optional().default(""),
  taxableAmount: posNumStr,
  gstRatePercent: nonNegNumStr.optional().default("0"),
  isInterstate: z.boolean().optional().default(false),
  paymentMethod: z.enum([
    "cash",
    "upi",
    "bank_transfer",
    "card",
    "cheque",
    "payable",
    "other",
  ]),
  itcEligibility: z
    .enum(["eligible", "ineligible", "not_applicable"])
    .optional()
    .default("not_applicable"),
  isRecurring: z.boolean().optional().default(false),
  description: z.string().trim().max(300).optional().default(""),
  idempotencyKey: z.string().trim().optional(),
});

export const reconciliationSchema = z.object({
  bankAccountId: z.string().uuid("Select a cash/bank account."),
  statementDate: z.string().trim().min(8),
  statementClosingBalance: numStr,
  bookClosingBalance: numStr,
  notes: z.string().trim().max(300).optional().default(""),
});
