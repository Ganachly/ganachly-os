import { roundMoney, toDecimal, type NumericInput } from "@/lib/decimal";
import type { PayBasis } from "./types";

export interface PayrollCalculationInput {
  payBasis: PayBasis;
  baseSalary: NumericInput;
  hraAllowance?: NumericInput;
  otherAllowances?: NumericInput;
  defaultDeductions?: NumericInput;
  daysWorked: NumericInput;
  standardDaysInMonth?: number;
  hoursWorked?: NumericInput;
  overtimeBonus?: NumericInput;
  advancesDeducted?: NumericInput;
  otherDeductions?: NumericInput;
}

export interface PayrollCalculationResult {
  grossSalary: string;
  overtimeBonus: string;
  advancesDeducted: string;
  totalOtherDeductions: string;
  netPayable: string;
}

/**
 * Pure decimal-safe configurable salary calculator.
 * Important: Does NOT assume statutory PF/ESI/PT/TDS compliance.
 * Figures must be reviewed by the business owner or CA before payout.
 */
export function calculateNetSalary(
  input: PayrollCalculationInput
): PayrollCalculationResult {
  const base = toDecimal(input.baseSalary);
  const hra = toDecimal(input.hraAllowance ?? 0);
  const allow = toDecimal(input.otherAllowances ?? 0);
  const defDed = toDecimal(input.defaultDeductions ?? 0);
  const days = toDecimal(input.daysWorked);
  const stdDays = toDecimal(input.standardDaysInMonth ?? 30);
  const hours = toDecimal(input.hoursWorked ?? 0);
  const overtime = roundMoney(input.overtimeBonus ?? 0);
  const advances = roundMoney(input.advancesDeducted ?? 0);
  const extraDed = toDecimal(input.otherDeductions ?? 0);

  let grossRaw = toDecimal(0);
  if (input.payBasis === "monthly") {
    const monthlyFixed = base.plus(hra).plus(allow);
    grossRaw = stdDays.greaterThan(0)
      ? monthlyFixed.times(days).dividedBy(stdDays)
      : monthlyFixed;
  } else if (input.payBasis === "daily") {
    grossRaw = base.times(days).plus(hra).plus(allow);
  } else {
    grossRaw = base.times(hours).plus(hra).plus(allow);
  }

  const grossSalary = roundMoney(grossRaw);
  const totalOtherDeductions = roundMoney(defDed.plus(extraDed));
  const rawNet = grossSalary
    .plus(overtime)
    .minus(advances)
    .minus(totalOtherDeductions);
  const netPayable = rawNet.lessThan(0) ? roundMoney(0) : roundMoney(rawNet);

  return {
    grossSalary: grossSalary.toFixed(2),
    overtimeBonus: overtime.toFixed(2),
    advancesDeducted: advances.toFixed(2),
    totalOtherDeductions: totalOtherDeductions.toFixed(2),
    netPayable: netPayable.toFixed(2),
  };
}
