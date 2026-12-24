import { addMoney, mulMoney, roundMoney, subMoney, toDecimal, type NumericInput } from "@/lib/decimal";
import { calculateGST, DEFAULT_SUPPLIER_STATE_CODE, type IndianStateCode } from "@/lib/gst";

export interface OrderLineInput {
  quantity: NumericInput;
  unitPrice: NumericInput;
  discountAmount?: NumericInput;
  gstRatePercent: NumericInput;
  taxInclusive: boolean;
}

export interface OrderLineComputed {
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  taxAmount: string;
  lineTotal: string;
}

export interface OrderTotalsComputed {
  lines: OrderLineComputed[];
  subtotal: string;
  orderDiscount: string;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  taxAmount: string;
  packagingCharges: string;
  deliveryCharges: string;
  totalAmount: string;
  advanceAmount: string;
  balanceDue: string;
}

export function computeOrderTotals(params: {
  items: OrderLineInput[];
  supplierStateCode?: IndianStateCode;
  placeOfSupplyStateCode?: IndianStateCode;
  orderDiscount?: NumericInput;
  packagingCharges?: NumericInput;
  deliveryCharges?: NumericInput;
  advanceAmount?: NumericInput;
}): OrderTotalsComputed {
  const supplierState = params.supplierStateCode ?? DEFAULT_SUPPLIER_STATE_CODE;
  const posState = params.placeOfSupplyStateCode ?? supplierState;

  let subtotal = toDecimal("0");
  let taxableTotal = toDecimal("0");
  let cgstTotal = toDecimal("0");
  let sgstTotal = toDecimal("0");
  let igstTotal = toDecimal("0");
  let taxTotal = toDecimal("0");

  const lines: OrderLineComputed[] = params.items.map((item) => {
    const qty = toDecimal(item.quantity);
    const price = toDecimal(item.unitPrice);
    const lineDisc = roundMoney(item.discountAmount ?? "0");
    if (qty.lessThanOrEqualTo(0)) {
      throw new Error("Order line quantity must be greater than zero.");
    }

    const baseGross = roundMoney(mulMoney(price, qty).minus(lineDisc));
    const safeGross = baseGross.isNegative() ? toDecimal("0") : baseGross;

    const gst = calculateGST({
      amount: safeGross,
      ratePercent: item.gstRatePercent,
      supplierStateCode: supplierState,
      placeOfSupplyStateCode: posState,
      priceIncludesTax: item.taxInclusive,
    });

    subtotal = addMoney(subtotal, safeGross);
    taxableTotal = addMoney(taxableTotal, gst.taxableValue);
    cgstTotal = addMoney(cgstTotal, gst.cgstAmount);
    sgstTotal = addMoney(sgstTotal, gst.sgstAmount);
    igstTotal = addMoney(igstTotal, gst.igstAmount);
    taxTotal = addMoney(taxTotal, gst.totalTax);

    return {
      taxableAmount: gst.taxableValue,
      cgstAmount: gst.cgstAmount,
      sgstAmount: gst.sgstAmount,
      igstAmount: gst.igstAmount,
      taxAmount: gst.totalTax,
      lineTotal: gst.grossAmount,
    };
  });

  const orderDiscount = roundMoney(params.orderDiscount ?? "0");
  const packaging = roundMoney(params.packagingCharges ?? "0");
  const delivery = roundMoney(params.deliveryCharges ?? "0");
  const advance = roundMoney(params.advanceAmount ?? "0");

  const rawTotal = taxableTotal
    .plus(taxTotal)
    .minus(orderDiscount)
    .plus(packaging)
    .plus(delivery);
  const grandTotal = rawTotal.isNegative() ? toDecimal("0") : roundMoney(rawTotal);

  const rawBalance = subMoney(grandTotal, advance);
  const balanceDue = rawBalance.isNegative() ? toDecimal("0") : rawBalance;

  return {
    lines,
    subtotal: roundMoney(subtotal).toFixed(2),
    orderDiscount: orderDiscount.toFixed(2),
    taxableAmount: roundMoney(taxableTotal).toFixed(2),
    cgstAmount: roundMoney(cgstTotal).toFixed(2),
    sgstAmount: roundMoney(sgstTotal).toFixed(2),
    igstAmount: roundMoney(igstTotal).toFixed(2),
    taxAmount: roundMoney(taxTotal).toFixed(2),
    packagingCharges: packaging.toFixed(2),
    deliveryCharges: delivery.toFixed(2),
    totalAmount: grandTotal.toFixed(2),
    advanceAmount: advance.toFixed(2),
    balanceDue: balanceDue.toFixed(2),
  };
}
