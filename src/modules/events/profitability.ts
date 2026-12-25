import { roundMoney, roundQty, toDecimal, type NumericInput } from "@/lib/decimal";

export interface EventProfitabilityInput {
  transfers: readonly {
    transferredQty: NumericInput;
    soldQty: NumericInput;
    returnedQty: NumericInput;
    wastedQty: NumericInput;
    unitCost: NumericInput;
  }[];
  sales: readonly {
    totalAmount: NumericInput;
    paymentMethod: "cash" | "upi" | "card" | "other";
  }[];
  expenses: readonly { amount: NumericInput }[];
  actualCashCounted?: NumericInput;
  actualUpiReceived?: NumericInput;
}

export interface EventProfitabilityResult {
  totalTransferredQty: string;
  totalSoldQty: string;
  totalReturnedQty: string;
  totalWastedQty: string;
  wastagePercent: string;
  cashSales: string;
  upiSales: string;
  otherSales: string;
  totalRevenue: string;
  totalCogs: string;
  wastageLoss: string;
  totalExpenses: string;
  grossProfit: string;
  netProfit: string;
  paymentVariance: string;
}

/**
 * Pure decimal-safe event P&L calculator mirroring public.rpc_settle_event.
 * Note: Stock transferred to a stall is NOT revenue until actually sold.
 */
export function calculateEventProfitability(
  input: EventProfitabilityInput
): EventProfitabilityResult {
  let totTr = toDecimal(0);
  let totSold = toDecimal(0);
  let totRet = toDecimal(0);
  let totWaste = toDecimal(0);
  let cogs = toDecimal(0);
  let wasteLoss = toDecimal(0);

  for (const tr of input.transfers) {
    const tQty = toDecimal(tr.transferredQty);
    const sQty = toDecimal(tr.soldQty);
    const rQty = toDecimal(tr.returnedQty);
    const wQty = toDecimal(tr.wastedQty);
    const cost = toDecimal(tr.unitCost);

    totTr = totTr.plus(tQty);
    totSold = totSold.plus(sQty);
    totRet = totRet.plus(rQty);
    totWaste = totWaste.plus(wQty);
    cogs = cogs.plus(roundMoney(sQty.times(cost)));
    wasteLoss = wasteLoss.plus(roundMoney(wQty.times(cost)));
  }

  let cash = toDecimal(0);
  let upi = toDecimal(0);
  let other = toDecimal(0);

  for (const s of input.sales) {
    const amt = toDecimal(s.totalAmount);
    if (s.paymentMethod === "cash") cash = cash.plus(amt);
    else if (s.paymentMethod === "upi") upi = upi.plus(amt);
    else other = other.plus(amt);
  }

  let expenses = toDecimal(0);
  for (const e of input.expenses) {
    expenses = expenses.plus(e.amount);
  }

  const revenue = roundMoney(cash.plus(upi).plus(other));
  const totalCogs = roundMoney(cogs);
  const totalWasteLoss = roundMoney(wasteLoss);
  const totalExpenses = roundMoney(expenses);
  const grossProfit = roundMoney(revenue.minus(totalCogs));
  const netProfit = roundMoney(grossProfit.minus(totalWasteLoss).minus(totalExpenses));
  const wastagePercent = totTr.greaterThan(0)
    ? roundMoney(totWaste.dividedBy(totTr).times(100)).toFixed(2)
    : "0.00";

  const expectedCashUpi = cash.plus(upi);
  const countedCashUpi = toDecimal(input.actualCashCounted ?? cash).plus(
    input.actualUpiReceived ?? upi
  );
  const variance = roundMoney(countedCashUpi.minus(expectedCashUpi));

  return {
    totalTransferredQty: roundQty(totTr).toFixed(4),
    totalSoldQty: roundQty(totSold).toFixed(4),
    totalReturnedQty: roundQty(totRet).toFixed(4),
    totalWastedQty: roundQty(totWaste).toFixed(4),
    wastagePercent,
    cashSales: roundMoney(cash).toFixed(2),
    upiSales: roundMoney(upi).toFixed(2),
    otherSales: roundMoney(other).toFixed(2),
    totalRevenue: revenue.toFixed(2),
    totalCogs: totalCogs.toFixed(2),
    wastageLoss: totalWasteLoss.toFixed(2),
    totalExpenses: totalExpenses.toFixed(2),
    grossProfit: grossProfit.toFixed(2),
    netProfit: netProfit.toFixed(2),
    paymentVariance: variance.toFixed(2),
  };
}
