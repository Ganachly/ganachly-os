export type PaymentMethod = "cash" | "upi" | "card" | "bank_transfer" | "online_gateway" | "other";

export interface PosProductSnapshot {
  id: string;
  name: string;
  sku: string;
  categoryName: string;
  sellingPrice: string;
  gstRatePercent: string;
  taxInclusive: boolean;
}

export interface PosPaymentLeg {
  paymentMethod: PaymentMethod;
  amount: string;
  referenceNumber?: string;
}

export interface PosSalePayload {
  idempotencyKey: string;
  customerId?: string | null;
  customerName?: string;
  posShiftId?: string | null;
  discountAmount: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice?: string;
    discountAmount?: string;
  }[];
  payments: PosPaymentLeg[];
  createdAtISO: string;
}

export interface OfflineQueuedSale {
  idempotencyKey: string;
  payload: PosSalePayload;
  status: "pending" | "failed";
  attempts: number;
  lastError: string | null;
  queuedAt: string;
}

export interface PosShiftRow {
  id: string;
  shiftNumber: string;
  status: "open" | "closed";
  openingCash: string;
  expectedCash: string;
  countedCash: string | null;
  cashVariance: string | null;
  notes: string;
  openedAt: string;
  closedAt: string | null;
}
