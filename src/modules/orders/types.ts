export const ORDER_STATUSES = [
  "enquiry",
  "quotation",
  "confirmed",
  "awaiting_advance",
  "accepted",
  "in_production",
  "ready",
  "out_for_delivery",
  "completed",
  "cancelled",
  "refunded",
] as const;

export const ORDER_CHANNELS = [
  "walk_in",
  "website",
  "whatsapp",
  "instagram",
  "phone",
  "event",
  "custom",
  "pos",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderChannel = (typeof ORDER_CHANNELS)[number];

export interface OrderSummaryRow {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  channel: string;
  orderStatus: string;
  paymentStatus: string;
  fulfillmentType: string;
  orderDate: string;
  scheduledDate: string | null;
  scheduledTime: string | null;
  totalAmount: string;
  paidAmount: string;
  refundedAmount: string;
  balanceDue: string;
}

export interface OrderDetailData {
  order: OrderSummaryRow & {
    placeOfSupplyStateCode: string;
    subtotal: string;
    discountAmount: string;
    taxableAmount: string;
    cgstAmount: string;
    sgstAmount: string;
    igstAmount: string;
    taxAmount: string;
    packagingCharges: string;
    deliveryCharges: string;
    specialInstructions: string;
    internalNotes: string;
  };
  items: {
    id: string;
    productId: string | null;
    productName: string;
    sku: string;
    hsnSac: string;
    quantity: string;
    unitPrice: string;
    gstRatePercent: string;
    taxableAmount: string;
    cgstAmount: string;
    sgstAmount: string;
    igstAmount: string;
    lineTotal: string;
    customizationNotes: string;
  }[];
  payments: {
    id: string;
    paymentNumber: string;
    paymentMethod: string;
    paymentType: string;
    amount: string;
    referenceNumber: string;
    receivedAt: string;
  }[];
  refunds: {
    id: string;
    refundNumber: string;
    refundMethod: string;
    amount: string;
    reason: string;
    processedAt: string;
  }[];
  history: {
    id: string;
    fromStatus: string | null;
    toStatus: string;
    reason: string;
    createdAt: string;
  }[];
  invoice: {
    id: string;
    invoiceNumber: string;
    invoiceType: string;
    invoiceDate: string;
  } | null;
}
