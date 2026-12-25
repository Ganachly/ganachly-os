export type EventStatus = "planned" | "active" | "settling" | "settled" | "cancelled";

export interface EventRow {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  stallNumber: string;
  startDate: string;
  endDate: string;
  status: EventStatus;
  budgetAmount: string;
  notes: string;
  totalRevenue: string;
  totalExpenses: string;
  netProfit: string | null;
}

export interface EventExpenseRow {
  id: string;
  eventId: string;
  expenseType: string;
  expenseDate: string;
  vendorName: string;
  amount: string;
  paymentMethod: string;
  description: string;
}

export interface EventTransferRow {
  id: string;
  eventId: string;
  eventCode?: string;
  eventName?: string;
  inventoryItemId: string;
  itemName: string;
  unitCode: string;
  transferredQty: string;
  soldQty: string;
  returnedQty: string;
  wastedQty: string;
  closingQty: string;
  unitCostSnapshot: string;
  sellingPriceSnapshot: string;
}

export interface EventSaleRow {
  id: string;
  eventId: string;
  saleDate: string;
  itemLabel: string;
  quantity: string;
  unitPrice: string;
  totalAmount: string;
  paymentMethod: "cash" | "upi" | "card" | "other";
  referenceNumber: string;
}

export interface EventSettlementRow {
  id: string;
  eventId: string;
  eventCode?: string;
  eventName?: string;
  settledAt: string;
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
  actualCashCounted: string;
  actualUpiReceived: string;
  paymentVariance: string;
  notes: string;
}

export interface EventDetailData extends EventRow {
  expenses: EventExpenseRow[];
  transfers: EventTransferRow[];
  sales: EventSaleRow[];
  settlement: EventSettlementRow | null;
}
