import { describe, expect, it } from "vitest";
import {
  buildBalanceSheet,
  buildCashFlow,
  buildProfitLoss,
  buildTrialBalance,
  validateJournalBalance,
  type LedgerBalanceInput,
} from "../accounting";

describe("Double-entry accounting engine", () => {
  it("validates balanced vs unbalanced journal entries strictly", () => {
    expect(
      validateJournalBalance([
        { debitAmount: "100.00", creditAmount: "0" },
        { debitAmount: "0", creditAmount: "90.00" },
      ]).balanced
    ).toBe(false);

    expect(
      validateJournalBalance([
        { debitAmount: "1050.00", creditAmount: "0" },
        { debitAmount: "0", creditAmount: "1000.00" },
        { debitAmount: "0", creditAmount: "50.00" },
      ]).balanced
    ).toBe(true);

    // Reject line with both debit and credit
    expect(
      validateJournalBalance([
        { debitAmount: "50", creditAmount: "50" },
        { debitAmount: "0", creditAmount: "0" },
      ]).balanced
    ).toBe(false);
  });

  it("produces balanced Trial Balance, P&L, Balance Sheet (A = L + E + NP), and Cash Flow", () => {
    // Scenario:
    // 1. Capital Rs 50,000 -> Dr Cash 50,000, Cr Equity 50,000
    // 2. Inventory bought on credit Rs 10,000 -> Dr Inventory 10,000, Cr AP 10,000
    // 3. Cash sale Rs 20,000 -> Dr Cash 20,000, Cr Revenue 20,000
    // 4. COGS Rs 8,000 -> Dr COGS 8,000, Cr Inventory 8,000
    // 5. Rent paid cash Rs 3,000 -> Dr Rent 3,000, Cr Cash 3,000
    const ledger: LedgerBalanceInput[] = [
      { accountId: "1", code: "1000", name: "Cash", accountType: "asset", accountSubtype: "cash", normalBalance: "debit", totalDebit: "70000", totalCredit: "3000" },
      { accountId: "2", code: "1200", name: "Inventory", accountType: "asset", normalBalance: "debit", totalDebit: "10000", totalCredit: "8000" },
      { accountId: "3", code: "2000", name: "Accounts Payable", accountType: "liability", normalBalance: "credit", totalDebit: "0", totalCredit: "10000" },
      { accountId: "4", code: "3000", name: "Owner Capital", accountType: "equity", normalBalance: "credit", totalDebit: "0", totalCredit: "50000" },
      { accountId: "5", code: "4000", name: "Sales Revenue", accountType: "revenue", normalBalance: "credit", totalDebit: "0", totalCredit: "20000" },
      { accountId: "6", code: "5000", name: "COGS", accountType: "cogs", normalBalance: "debit", totalDebit: "8000", totalCredit: "0" },
      { accountId: "7", code: "6000", name: "Rent", accountType: "expense", normalBalance: "debit", totalDebit: "3000", totalCredit: "0" },
    ];

    const tb = buildTrialBalance(ledger);
    expect(tb.isBalanced).toBe(true);
    expect(tb.totalDebits).toBe("80000.00");
    expect(tb.totalCredits).toBe("80000.00");

    const pl = buildProfitLoss(ledger);
    expect(pl.revenue).toBe("20000.00");
    expect(pl.cogs).toBe("8000.00");
    expect(pl.grossProfit).toBe("12000.00");
    expect(pl.operatingExpenses).toBe("3000.00");
    expect(pl.netProfit).toBe("9000.00");

    const bs = buildBalanceSheet(ledger);
    // Assets: 67,000 + 2,000 = 69,000; L+E: 10,000 + 50,000 + 9,000 = 69,000
    expect(bs.assets).toBe("69000.00");
    expect(bs.liabilitiesAndEquity).toBe("69000.00");
    expect(bs.isBalanced).toBe(true);

    const cf = buildCashFlow(ledger);
    expect(cf.cashInflows).toBe("70000.00");
    expect(cf.cashOutflows).toBe("3000.00");
    expect(cf.closingCashAndBank).toBe("67000.00");
  });
});
