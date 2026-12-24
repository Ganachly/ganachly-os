export interface SupplierRow {
  id: string;
  supplierCode: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  gstin: string;
  paymentTermsDays: number;
  notes: string;
  isActive: boolean;
}

export interface PurchaseOrderItemRow {
  id: string;
  inventoryItemId: string;
  itemName: string;
  sku: string;
  unitId: string;
  unitCode: string;
  orderedQty: string;
  receivedQty: string;
  unitPrice: string;
  gstRatePercent: string;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  lineTotal: string;
}

export interface PurchaseOrderRow {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  supplierStateCode: string;
  orderDate: string;
  expectedDate: string | null;
  status: "draft" | "approved" | "sent" | "partially_received" | "received" | "cancelled";
  taxableAmount: string;
  taxAmount: string;
  totalAmount: string;
  notes: string;
  items: PurchaseOrderItemRow[];
}

export interface GoodsReceiptRow {
  id: string;
  grnNumber: string;
  supplierId: string;
  supplierName: string;
  purchaseOrderId: string | null;
  poNumber: string | null;
  receivedDate: string;
  challanNumber: string;
  qcStatus: "pending" | "passed" | "partial" | "rejected";
  status: "posted" | "cancelled";
  itemCount: number;
  notes: string;
}

export interface SupplierInvoiceRow {
  id: string;
  internalBillNumber: string;
  supplierInvoiceNumber: string;
  supplierId: string;
  supplierName: string;
  supplierGstin: string;
  supplierStateCode: string;
  purchaseOrderId: string | null;
  invoiceDate: string;
  dueDate: string | null;
  taxableAmount: string;
  cgstAmount: string;
  sgstAmount: string;
  igstAmount: string;
  taxAmount: string;
  totalAmount: string;
  paidAmount: string;
  balanceDue: string;
  paymentStatus: "unpaid" | "partial" | "paid" | "void";
  itcEligibility: "eligible" | "ineligible" | "pending_review";
  journalEntryId: string | null;
}

export interface PurchasingSummaryStats {
  activeSuppliers: number;
  openPoCount: number;
  grnCount: number;
  totalPayables: string;
  overdueBillsCount: number;
}
