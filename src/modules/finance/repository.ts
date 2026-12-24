import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, toDecimal } from "@/lib/decimal";
import {
  buildBalanceSheet,
  buildCashFlow,
  buildProfitLoss,
  buildTrialBalance,
  type LedgerBalanceInput,
} from "./accounting";
import type {
  AccountRow,
  BankAccountRow,
  ExpenseCategoryRow,
  ExpenseRow,
  JournalEntryLineRow,
  JournalEntryRow,
  ReconciliationRow,
} from "./types";

export async function listAccounts(businessId: string): Promise<AccountRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("accounts")
    .select(
      "id, code, name, account_type, account_subtype, normal_balance, is_system, is_active, description"
    )
    .eq("business_id", businessId)
    .order("code", { ascending: true });

  return (data ?? []).map((a) => ({
    id: a.id,
    code: a.code,
    name: a.name,
    accountType: a.account_type as AccountRow["accountType"],
    accountSubtype: a.account_subtype,
    normalBalance: a.normal_balance as "debit" | "credit",
    isSystem: a.is_system,
    isActive: a.is_active,
    description: a.description,
  }));
}

export async function listJournalEntries(
  businessId: string,
  limit = 100
): Promise<JournalEntryRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("journal_entries")
    .select(
      "id, entry_number, entry_date, status, source_type, reference_number, narration, total_debit, total_credit, reversal_reason, posted_at, journal_entry_lines(id, account_id, line_number, description, debit_amount, credit_amount, accounts!journal_entry_lines_account_id_fkey(code, name))"
    )
    .eq("business_id", businessId)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((j) => {
    const rawLines = Array.isArray(j.journal_entry_lines) ? j.journal_entry_lines : [];
    const lines: JournalEntryLineRow[] = rawLines
      .map((l) => {
        const acct = l.accounts as { code: string; name: string } | null;
        return {
          id: l.id,
          accountId: l.account_id,
          accountCode: acct?.code ?? "",
          accountName: acct?.name ?? "",
          lineNumber: l.line_number,
          description: l.description,
          debitAmount: roundMoney(l.debit_amount).toFixed(2),
          creditAmount: roundMoney(l.credit_amount).toFixed(2),
        };
      })
      .sort((a, b) => a.lineNumber - b.lineNumber);

    return {
      id: j.id,
      entryNumber: j.entry_number,
      entryDate: j.entry_date,
      status: j.status as JournalEntryRow["status"],
      sourceType: j.source_type,
      referenceNumber: j.reference_number,
      narration: j.narration,
      totalDebit: roundMoney(j.total_debit).toFixed(2),
      totalCredit: roundMoney(j.total_credit).toFixed(2),
      reversalReason: j.reversal_reason,
      postedAt: j.posted_at,
      lines,
    };
  });
}

export async function listExpenseCategories(
  businessId: string
): Promise<ExpenseCategoryRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("expense_categories")
    .select("id, name, slug, default_account_id, description, is_active")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true });

  return (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    defaultAccountId: c.default_account_id,
    description: c.description,
    isActive: c.is_active,
  }));
}

export async function listExpenses(businessId: string): Promise<ExpenseRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("expenses")
    .select(
      "id, expense_number, expense_date, category_id, vendor_name, vendor_gstin, invoice_number, taxable_amount, gst_rate_percent, cgst_amount, sgst_amount, igst_amount, tax_amount, total_amount, payment_method, payment_status, itc_eligibility, is_recurring, description, journal_entry_id, expense_categories!expenses_category_id_fkey(name)"
    )
    .eq("business_id", businessId)
    .order("expense_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(150);

  return (data ?? []).map((e) => ({
    id: e.id,
    expenseNumber: e.expense_number,
    expenseDate: e.expense_date,
    categoryId: e.category_id,
    categoryName:
      (e.expense_categories as { name: string } | null)?.name ?? "General",
    vendorName: e.vendor_name,
    vendorGstin: e.vendor_gstin,
    invoiceNumber: e.invoice_number,
    taxableAmount: roundMoney(e.taxable_amount).toFixed(2),
    gstRatePercent: String(e.gst_rate_percent),
    cgstAmount: roundMoney(e.cgst_amount).toFixed(2),
    sgstAmount: roundMoney(e.sgst_amount).toFixed(2),
    igstAmount: roundMoney(e.igst_amount).toFixed(2),
    taxAmount: roundMoney(e.tax_amount).toFixed(2),
    totalAmount: roundMoney(e.total_amount).toFixed(2),
    paymentMethod: e.payment_method,
    paymentStatus: e.payment_status as "paid" | "unpaid",
    itcEligibility: e.itc_eligibility as ExpenseRow["itcEligibility"],
    isRecurring: e.is_recurring,
    description: e.description,
    journalEntryId: e.journal_entry_id,
  }));
}

export async function listBankAccounts(
  businessId: string
): Promise<BankAccountRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("bank_accounts")
    .select(
      "id, account_name, account_kind, bank_name, account_number_masked, upi_id, opening_balance, is_default"
    )
    .eq("business_id", businessId)
    .order("is_default", { ascending: false });

  return (data ?? []).map((b) => ({
    id: b.id,
    accountName: b.account_name,
    accountKind: b.account_kind as BankAccountRow["accountKind"],
    bankName: b.bank_name,
    accountNumberMasked: b.account_number_masked,
    upiId: b.upi_id,
    openingBalance: roundMoney(b.opening_balance).toFixed(2),
    isDefault: b.is_default,
  }));
}

export async function listReconciliations(
  businessId: string
): Promise<ReconciliationRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("reconciliations")
    .select(
      "id, bank_account_id, statement_date, statement_closing_balance, book_closing_balance, difference_amount, status, notes, bank_accounts!reconciliations_bank_account_id_fkey(account_name)"
    )
    .eq("business_id", businessId)
    .order("statement_date", { ascending: false })
    .limit(50);

  return (data ?? []).map((r) => ({
    id: r.id,
    bankAccountId: r.bank_account_id,
    bankAccountName:
      (r.bank_accounts as { account_name: string } | null)?.account_name ?? "Account",
    statementDate: r.statement_date,
    statementClosingBalance: roundMoney(r.statement_closing_balance).toFixed(2),
    bookClosingBalance: roundMoney(r.book_closing_balance).toFixed(2),
    differenceAmount: roundMoney(r.difference_amount ?? 0).toFixed(2),
    status: r.status as "draft" | "reconciled",
    notes: r.notes,
  }));
}

export async function getLedgerBalanceInputs(
  businessId: string
): Promise<LedgerBalanceInput[]> {
  const supabase = await createServerSupabaseClient();
  const [{ data: accounts }, { data: lines }] = await Promise.all([
    supabase
      .from("accounts")
      .select("id, code, name, account_type, account_subtype, normal_balance")
      .eq("business_id", businessId)
      .order("code", { ascending: true }),
    supabase
      .from("journal_entry_lines")
      .select("account_id, debit_amount, credit_amount")
      .eq("business_id", businessId),
  ]);

  const totals = new Map<string, { dr: ReturnType<typeof toDecimal>; cr: ReturnType<typeof toDecimal> }>();
  for (const l of lines ?? []) {
    const t = totals.get(l.account_id) ?? { dr: toDecimal(0), cr: toDecimal(0) };
    t.dr = t.dr.plus(toDecimal(l.debit_amount));
    t.cr = t.cr.plus(toDecimal(l.credit_amount));
    totals.set(l.account_id, t);
  }

  return (accounts ?? []).map((a) => {
    const t = totals.get(a.id) ?? { dr: toDecimal(0), cr: toDecimal(0) };
    return {
      accountId: a.id,
      code: a.code,
      name: a.name,
      accountType: a.account_type as LedgerBalanceInput["accountType"],
      accountSubtype: a.account_subtype,
      normalBalance: a.normal_balance as "debit" | "credit",
      totalDebit: t.dr.toFixed(2),
      totalCredit: t.cr.toFixed(2),
    };
  });
}

export async function getFinancialStatements(businessId: string) {
  const inputs = await getLedgerBalanceInputs(businessId);
  return {
    trialBalance: buildTrialBalance(inputs),
    profitLoss: buildProfitLoss(inputs),
    balanceSheet: buildBalanceSheet(inputs),
    cashFlow: buildCashFlow(inputs),
  };
}

export async function listCustomerReceivables(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_name_snapshot, order_date, total_amount, paid_amount, balance_due, payment_status"
    )
    .eq("business_id", businessId)
    .gt("balance_due", 0)
    .neq("order_status", "cancelled")
    .order("order_date", { ascending: false })
    .limit(100);

  return (data ?? []).map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name_snapshot,
    orderDate: o.order_date,
    totalAmount: roundMoney(o.total_amount).toFixed(2),
    paidAmount: roundMoney(o.paid_amount).toFixed(2),
    balanceDue: roundMoney(o.balance_due ?? 0).toFixed(2),
    paymentStatus: o.payment_status,
  }));
}

export async function listRecentPayments(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const [{ data: custPays }, { data: supPays }] = await Promise.all([
    supabase
      .from("payments")
      .select("id, payment_number, received_at, amount, payment_method, reference_number")
      .eq("business_id", businessId)
      .order("received_at", { ascending: false })
      .limit(50),
    supabase
      .from("supplier_payments")
      .select("id, payment_number, payment_date, amount, payment_method, reference_number")
      .eq("business_id", businessId)
      .order("payment_date", { ascending: false })
      .limit(50),
  ]);

  return {
    customerPayments: (custPays ?? []).map((p) => ({
      id: p.id,
      number: p.payment_number,
      date: p.received_at,
      amount: roundMoney(p.amount).toFixed(2),
      method: p.payment_method,
      reference: p.reference_number ?? "",
    })),
    supplierPayments: (supPays ?? []).map((p) => ({
      id: p.id,
      number: p.payment_number,
      date: p.payment_date,
      amount: roundMoney(p.amount).toFixed(2),
      method: p.payment_method,
      reference: p.reference_number,
    })),
  };
}
