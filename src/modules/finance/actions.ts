"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, requirePermission, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  accountSchema,
  postJournalSchema,
  reconciliationSchema,
  recordExpenseSchema,
  reverseJournalSchema,
} from "./schemas";

function revalidateFinancePaths() {
  revalidatePath("/finance");
  revalidatePath("/finance/accounts");
  revalidatePath("/finance/journals");
  revalidatePath("/finance/transactions");
  revalidatePath("/finance/expenses");
  revalidatePath("/finance/income");
  revalidatePath("/finance/payments");
  revalidatePath("/finance/receivables");
  revalidatePath("/finance/payables");
  revalidatePath("/finance/reports");
  revalidatePath("/finance/profit-loss");
  revalidatePath("/finance/balance-sheet");
  revalidatePath("/finance/cash-flow");
  revalidatePath("/gst");
  revalidatePath("/gst/input-tax-credit");
}

export async function createAccountAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("finance.post_journal");
    const parsed = accountSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the account details." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("accounts")
      .insert({
        business_id: ctx.businessId,
        code: parsed.data.code.toUpperCase(),
        name: parsed.data.name,
        account_type: parsed.data.accountType,
        normal_balance: parsed.data.normalBalance,
        description: parsed.data.description,
        is_system: false,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Account exists." } };
    }

    revalidateFinancePaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function postJournalEntryAction(
  input: unknown
): Promise<ActionResult<{ journalEntryId: string; entryNumber: string; duplicate: boolean }>> {
  try {
    await requirePermission("finance.post_journal");
    const parsed = postJournalSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the journal lines (minimum 2).",
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_post_journal_entry", {
      p_payload: {
        entry_date: parsed.data.entryDate,
        source_type: "manual",
        reference_number: parsed.data.referenceNumber,
        narration: parsed.data.narration,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
        lines: parsed.data.lines.map((l) => ({
          account_id: l.accountId,
          description: l.description,
          debit_amount: Number(l.debitAmount || 0),
          credit_amount: Number(l.creditAmount || 0),
        })),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as {
      journal_entry_id: string;
      entry_number: string;
      duplicate: boolean;
    };
    revalidateFinancePaths();
    return {
      ok: true,
      data: {
        journalEntryId: res.journal_entry_id,
        entryNumber: res.entry_number,
        duplicate: Boolean(res.duplicate),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function reverseJournalEntryAction(
  input: unknown
): Promise<ActionResult<{ reversalEntryNumber: string }>> {
  try {
    await requirePermission("finance.post_journal");
    const parsed = reverseJournalSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Provide a reversal reason (min 5 chars)." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_reverse_journal_entry", {
      p_payload: {
        journal_entry_id: parsed.data.journalEntryId,
        reason: parsed.data.reason,
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { reversal_entry_number: string };
    revalidateFinancePaths();
    return { ok: true, data: { reversalEntryNumber: res.reversal_entry_number } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordExpenseAction(
  input: unknown
): Promise<ActionResult<{ expenseId: string; expenseNumber: string; totalAmount: string }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "finance.manage_expenses") &&
      !userHasPermission(ctx, "finance.post_journal")
    ) {
      throw new ForbiddenError("Missing permission to record expenses.", "finance");
    }

    const parsed = recordExpenseSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the expense fields." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_record_expense", {
      p_payload: {
        category_id: parsed.data.categoryId,
        expense_date: parsed.data.expenseDate,
        vendor_name: parsed.data.vendorName,
        vendor_gstin: parsed.data.vendorGstin.toUpperCase(),
        invoice_number: parsed.data.invoiceNumber,
        taxable_amount: Number(parsed.data.taxableAmount),
        gst_rate_percent: Number(parsed.data.gstRatePercent || 0),
        is_interstate: parsed.data.isInterstate,
        payment_method: parsed.data.paymentMethod,
        itc_eligibility: parsed.data.itcEligibility,
        is_recurring: parsed.data.isRecurring,
        description: parsed.data.description,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as {
      expense_id: string;
      expense_number: string;
      total_amount: number;
    };
    revalidateFinancePaths();
    return {
      ok: true,
      data: {
        expenseId: res.expense_id,
        expenseNumber: res.expense_number,
        totalAmount: String(res.total_amount),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordReconciliationAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("finance.post_journal");
    const parsed = reconciliationSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the reconciliation values." },
      };
    }

    const diff = Number(parsed.data.statementClosingBalance) - Number(parsed.data.bookClosingBalance);
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("reconciliations")
      .insert({
        business_id: ctx.businessId,
        bank_account_id: parsed.data.bankAccountId,
        statement_date: parsed.data.statementDate,
        statement_closing_balance: Number(parsed.data.statementClosingBalance),
        book_closing_balance: Number(parsed.data.bookClosingBalance),
        status: Math.abs(diff) < 0.01 ? "reconciled" : "draft",
        notes: parsed.data.notes,
        reconciled_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to save reconciliation." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "finance",
      action: "bank_reconciliation",
      entityType: "reconciliation",
      entityId: data.id,
      afterData: parsed.data,
    });

    revalidateFinancePaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
