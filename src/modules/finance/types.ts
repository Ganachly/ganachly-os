export type AccountType =
  | "asset"
  | "liability"
  | "equity"
  | "revenue"
  | "cogs"
  | "expense"
  | "other_income"
  | "tax";

export interface AccountRow {
  id: string;
  code: string;
  name: string;
  accountType: AccountType;
  accountSubtype: string;
  normalBalance: "debit" | "credit";
  isSystem: boolean;
  isActive: boolean;
  description: string;
}

export interface JournalEntryLineRow {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  lineNumber: number;
  description: string;
  debitAmount: string;
  creditAmount: string;
}

export interface JournalEntryRow {
  id: string;
  entryNumber: string;
  entryDate: string;
  status: "draft" | "posted" | "reversed";
  sourceType: string;
  referenceNumber: string;
  narration: string;
  totalDebit: string;
  totalCredit: string;
  reversalReason: string;
  postedAt: string | null;
  lines: JournalEntryLineRow[];
}

export interface ExpenseCategoryRow {
  id: string;
  name: string;
  slug: string;
  defaultAccountId: string | null;
  description: string;
  isActive: boolean;
}

export interface ExpenseRow {
  id: string;
  expenseNumber: string;
  expenseDate: string;
  categoryId: string;
  categoryName: string;
  vendorName: string;
  vendorGstin: string;
  invoiceNumber: string;
  taxableAmount: string;
  gstRatePercent: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  taxAmount: string;
  totalAmount: string;
  paymentMethod: string;
  paymentStatus: "paid" | "unpaid";
  itcEligibility: "eligible" | "ineligible" | "not_applicable";
  isRecurring: boolean;
  description: string;
  journalEntryId: string | null;
}

export interface BankAccountRow {
  id: string;
  accountName: string;
  accountKind: "cash" | "bank" | "upi" | "payment_gateway";
  bankName: string;
  accountNumberMasked: string;
  upiId: string;
  openingBalance: string;
  isDefault: boolean;
}

export interface ReconciliationRow {
  id: string;
  bankAccountId: string;
  bankAccountName: string;
  statementDate: string;
  statementClosingBalance: string;
  bookClosingBalance: string;
  differenceAmount: string;
  status: "draft" | "reconciled";
  notes: string;
}
