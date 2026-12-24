import Decimal from "decimal.js";

Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type NumericInput = string | number | Decimal;

export function toDecimal(value: NumericInput): Decimal {
  if (value instanceof Decimal) {
    return value;
  }
  const str = typeof value === "number" ? value.toString() : value.trim();
  if (!str) {
    throw new Error("Numeric value cannot be empty.");
  }
  const parsed = new Decimal(str);
  if (!parsed.isFinite()) {
    throw new Error(`Invalid numeric value: ${str}`);
  }
  return parsed;
}

export function roundMoney(value: NumericInput): Decimal {
  return toDecimal(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

export function roundQty(value: NumericInput): Decimal {
  return toDecimal(value).toDecimalPlaces(4, Decimal.ROUND_HALF_UP);
}

export function addMoney(a: NumericInput, b: NumericInput): Decimal {
  return roundMoney(toDecimal(a).plus(toDecimal(b)));
}

export function subMoney(a: NumericInput, b: NumericInput): Decimal {
  return roundMoney(toDecimal(a).minus(toDecimal(b)));
}

export function mulMoney(a: NumericInput, b: NumericInput): Decimal {
  return roundMoney(toDecimal(a).times(toDecimal(b)));
}

export function divMoney(a: NumericInput, b: NumericInput): Decimal {
  const divisor = toDecimal(b);
  if (divisor.isZero()) {
    throw new Error("Division by zero in monetary calculation.");
  }
  return roundMoney(toDecimal(a).dividedBy(divisor));
}

export function sumMoney(values: ReadonlyArray<NumericInput>): Decimal {
  return roundMoney(
    values.reduce<Decimal>((acc, v) => acc.plus(toDecimal(v)), new Decimal(0))
  );
}

export function isBalanced(
  debits: ReadonlyArray<NumericInput>,
  credits: ReadonlyArray<NumericInput>
): boolean {
  return sumMoney(debits).equals(sumMoney(credits));
}

export function toMoneyString(value: NumericInput): string {
  return roundMoney(value).toFixed(2);
}

export function toQtyString(value: NumericInput): string {
  return roundQty(value).toFixed(4);
}

const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value: NumericInput): string {
  const rounded = roundMoney(value);
  return INR_FORMATTER.format(Number(rounded.toFixed(2)));
}
