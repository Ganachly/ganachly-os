import { roundMoney, toDecimal, type NumericInput } from "@/lib/decimal";
import type { AccountType } from "./types";

export interface LedgerBalanceInput {
  accountId: string;
  code: string;
  name: string;
  accountType: AccountType;
  accountSubtype?: string;
  normalBalance: "debit" | "credit";
  totalDebit: NumericInput;
  totalCredit: NumericInput;
}

export interface TrialBalanceLine {
  accountId: string;
  code: string;
  name: string;
  accountType: AccountType;
  debitBalance: string;
  creditBalance: string;
}

export interface TrialBalanceReport {
  lines: TrialBalanceLine[];
  totalDebits: string;
  totalCredits: string;
  isBalanced: boolean;
}

export interface ProfitLossReport {
  revenue: string;
  otherIncome: string;
  cogs: string;
  grossProfit: string;
  grossMarginPercent: string;
  operatingExpenses: string;
  netProfit: string;
  netMarginPercent: string;
  expenseBreakdown: { name: string; code: string; amount: string }[];
}

export interface BalanceSheetReport {
  assets: string;
  liabilities: string;
  equityBeforeProfit: string;
  currentNetProfit: string;
  totalEquity: string;
  liabilitiesAndEquity: string;
  isBalanced: boolean;
  difference: string;
}

export interface CashFlowReport {
  cashInflows: string;
  cashOutflows: string;
  netCashChange: string;
  closingCashAndBank: string;
}

export function validateJournalBalance(
  lines: readonly { debitAmount: NumericInput; creditAmount: NumericInput }[]
): { balanced: boolean; totalDebit: string; totalCredit: string; error?: string } {
  if (lines.length < 2) {
    return {
      balanced: false,
      totalDebit: "0.00",
      totalCredit: "0.00",
      error: "At least 2 lines are required.",
    };
  }
  let dr = toDecimal(0);
  let cr = toDecimal(0);
  for (const line of lines) {
    const d = roundMoney(line.debitAmount || 0);
    const c = roundMoney(line.creditAmount || 0);
    if (d.isNegative() || c.isNegative()) {
      return {
        balanced: false,
        totalDebit: dr.toFixed(2),
        totalCredit: cr.toFixed(2),
        error: "Amounts cannot be negative.",
      };
    }
    if ((d.greaterThan(0) && c.greaterThan(0)) || (d.isZero() && c.isZero())) {
      return {
        balanced: false,
        totalDebit: dr.toFixed(2),
        totalCredit: cr.toFixed(2),
        error: "Each line must have strictly either a debit or a credit.",
      };
    }
    dr = dr.plus(d);
    cr = cr.plus(c);
  }
  const totalDr = roundMoney(dr);
  const totalCr = roundMoney(cr);
  return {
    balanced: totalDr.greaterThan(0) && totalDr.equals(totalCr),
    totalDebit: totalDr.toFixed(2),
    totalCredit: totalCr.toFixed(2),
    error: !totalDr.equals(totalCr)
      ? `Unbalanced: Debits ₹${totalDr.toFixed(2)} ≠ Credits ₹${totalCr.toFixed(2)}`
      : undefined,
  };
}

export function buildTrialBalance(
  accounts: readonly LedgerBalanceInput[]
): TrialBalanceReport {
  let totalDr = toDecimal(0);
  let totalCr = toDecimal(0);
  const lines: TrialBalanceLine[] = [];

  for (const a of accounts) {
    const net = toDecimal(a.totalDebit).minus(toDecimal(a.totalCredit));
    if (net.isZero()) continue;
    const drBal = net.greaterThan(0) ? roundMoney(net) : toDecimal(0);
    const crBal = net.lessThan(0) ? roundMoney(net.abs()) : toDecimal(0);
    totalDr = totalDr.plus(drBal);
    totalCr = totalCr.plus(crBal);
    lines.push({
      accountId: a.accountId,
      code: a.code,
      name: a.name,
      accountType: a.accountType,
      debitBalance: drBal.toFixed(2),
      creditBalance: crBal.toFixed(2),
    });
  }

  const dr = roundMoney(totalDr);
  const cr = roundMoney(totalCr);
  return {
    lines,
    totalDebits: dr.toFixed(2),
    totalCredits: cr.toFixed(2),
    isBalanced: dr.equals(cr),
  };
}

export function buildProfitLoss(
  accounts: readonly LedgerBalanceInput[]
): ProfitLossReport {
  let revenue = toDecimal(0);
  let otherIncome = toDecimal(0);
  let cogs = toDecimal(0);
  let expenses = toDecimal(0);
  const expenseBreakdown: { name: string; code: string; amount: string }[] = [];

  for (const a of accounts) {
    const drMinusCr = toDecimal(a.totalDebit).minus(toDecimal(a.totalCredit));
    const crMinusDr = toDecimal(a.totalCredit).minus(toDecimal(a.totalDebit));

    if (a.accountType === "revenue") revenue = revenue.plus(crMinusDr);
    else if (a.accountType === "other_income") otherIncome = otherIncome.plus(crMinusDr);
    else if (a.accountType === "cogs") cogs = cogs.plus(drMinusCr);
    else if (a.accountType === "expense") {
      expenses = expenses.plus(drMinusCr);
      if (!drMinusCr.isZero()) {
        expenseBreakdown.push({
          name: a.name,
          code: a.code,
          amount: roundMoney(drMinusCr).toFixed(2),
        });
      }
    }
  }

  const rev = roundMoney(revenue);
  const oth = roundMoney(otherIncome);
  const cg = roundMoney(cogs);
  const gp = roundMoney(rev.minus(cg));
  const opEx = roundMoney(expenses);
  const np = roundMoney(gp.plus(oth).minus(opEx));
  const gpPct = rev.greaterThan(0)
    ? roundMoney(gp.dividedBy(rev).times(100)).toFixed(2)
    : "0.00";
  const npPct = rev.greaterThan(0)
    ? roundMoney(np.dividedBy(rev).times(100)).toFixed(2)
    : "0.00";

  return {
    revenue: rev.toFixed(2),
    otherIncome: oth.toFixed(2),
    cogs: cg.toFixed(2),
    grossProfit: gp.toFixed(2),
    grossMarginPercent: gpPct,
    operatingExpenses: opEx.toFixed(2),
    netProfit: np.toFixed(2),
    netMarginPercent: npPct,
    expenseBreakdown: expenseBreakdown.sort(
      (a, b) => Number(b.amount) - Number(a.amount)
    ),
  };
}

export function buildBalanceSheet(
  accounts: readonly LedgerBalanceInput[]
): BalanceSheetReport {
  let assets = toDecimal(0);
  let liabilities = toDecimal(0);
  let equity = toDecimal(0);

  for (const a of accounts) {
    const drMinusCr = toDecimal(a.totalDebit).minus(toDecimal(a.totalCredit));
    const crMinusDr = toDecimal(a.totalCredit).minus(toDecimal(a.totalDebit));

    if (a.accountType === "asset") assets = assets.plus(drMinusCr);
    else if (a.accountType === "tax") {
      if (a.normalBalance === "debit") assets = assets.plus(drMinusCr);
      else liabilities = liabilities.plus(crMinusDr);
    } else if (a.accountType === "liability") liabilities = liabilities.plus(crMinusDr);
    else if (a.accountType === "equity") equity = equity.plus(crMinusDr);
  }

  const pl = buildProfitLoss(accounts);
  const netProfit = toDecimal(pl.netProfit);
  const totalAssets = roundMoney(assets);
  const totalLiab = roundMoney(liabilities);
  const eqBefore = roundMoney(equity);
  const totalEq = roundMoney(eqBefore.plus(netProfit));
  const liabAndEq = roundMoney(totalLiab.plus(totalEq));
  const diff = roundMoney(totalAssets.minus(liabAndEq));

  return {
    assets: totalAssets.toFixed(2),
    liabilities: totalLiab.toFixed(2),
    equityBeforeProfit: eqBefore.toFixed(2),
    currentNetProfit: roundMoney(netProfit).toFixed(2),
    totalEquity: totalEq.toFixed(2),
    liabilitiesAndEquity: liabAndEq.toFixed(2),
    isBalanced: diff.isZero(),
    difference: diff.toFixed(2),
  };
}

export function buildCashFlow(
  accounts: readonly LedgerBalanceInput[]
): CashFlowReport {
  let inflows = toDecimal(0);
  let outflows = toDecimal(0);

  for (const a of accounts) {
    const isLiquid =
      a.accountSubtype === "cash" ||
      a.accountSubtype === "bank" ||
      a.code === "1000" ||
      a.code === "1010" ||
      a.code === "1020";
    if (!isLiquid) continue;
    inflows = inflows.plus(toDecimal(a.totalDebit));
    outflows = outflows.plus(toDecimal(a.totalCredit));
  }

  const net = roundMoney(inflows.minus(outflows));
  return {
    cashInflows: roundMoney(inflows).toFixed(2),
    cashOutflows: roundMoney(outflows).toFixed(2),
    netCashChange: net.toFixed(2),
    closingCashAndBank: net.toFixed(2),
  };
}
