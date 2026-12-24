import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listAccounts,
  listJournalEntries,
  listExpenseCategories,
  listExpenses,
  listBankAccounts,
  listReconciliations,
  getFinancialStatements,
  listCustomerReceivables,
  listRecentPayments,
} from "./repository";
export {
  validateJournalBalance,
  buildTrialBalance,
  buildProfitLoss,
  buildBalanceSheet,
  buildCashFlow,
} from "./accounting";
export { AccountsClient } from "./components/AccountsClient";
export { JournalsClient } from "./components/JournalsClient";
export { ExpensesClient } from "./components/ExpensesClient";
export { BankReconciliationClient } from "./components/BankReconciliationClient";
export type {
  AccountType,
  AccountRow,
  JournalEntryLineRow,
  JournalEntryRow,
  ExpenseCategoryRow,
  ExpenseRow,
  BankAccountRow,
  ReconciliationRow,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["finance"]!;
export type { ModuleContract };
