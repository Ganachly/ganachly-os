export type ReportKind =
  | "sales"
  | "products"
  | "inventory"
  | "production"
  | "finance"
  | "customers"
  | "events";

export interface ReportDateRange {
  from: string;
  to: string;
  label: string;
}

export interface SalesReportData {
  range: ReportDateRange;
  basis: "Accrual (Orders) & Cash (Payments)";
  totalOrders: number;
  billedRevenue: string;
  collectedAmount: string;
  averageOrderValue: string;
  byChannel: { name: string; orders: number; revenue: string }[];
  byPaymentMethod: { name: string; count: number; amount: string }[];
  daily: { date: string; orders: number; revenue: string }[];
}

export interface ProductsReportData {
  range: ReportDateRange;
  basis: "Accrual (Order Items vs Active Recipe Cost)";
  totalUnitsSold: string;
  totalRevenue: string;
  products: {
    productId: string;
    name: string;
    sku: string;
    qtySold: string;
    revenue: string;
    unitCost: string;
    grossProfit: string;
    marginPercent: string;
  }[];
}

export interface InventoryReportData {
  range: ReportDateRange;
  basis: "Stock Ledger (FEFO/Weighted Cost)";
  totalItems: number;
  lowStockCount: number;
  expiringSoonCount: number;
  totalValuation: string;
  totalWastageCost: string;
  items: {
    id: string;
    sku: string;
    name: string;
    unitCode: string;
    currentQty: string;
    reorderLevel: string;
    avgUnitCost: string;
    stockValue: string;
    isLowStock: boolean;
  }[];
  expiringBatches: {
    batchNumber: string;
    itemName: string;
    expiryDate: string;
    remainingQty: string;
  }[];
}

export interface ProductionReportData {
  range: ReportDateRange;
  basis: "Production Batch Ledger";
  totalBatches: number;
  completedBatches: number;
  totalPlannedYield: string;
  totalActualYield: string;
  yieldEfficiencyPercent: string;
  totalRejectedQty: string;
  totalWastageCost: string;
  batches: {
    batchNumber: string;
    recipeName: string;
    status: string;
    plannedYield: string;
    actualYield: string;
    rejectedQty: string;
    batchDate: string;
  }[];
}

export interface FinanceReportData {
  range: ReportDateRange;
  basis: "Accrual (Posted Double-Entry Journals & Expenses)";
  totalExpenses: string;
  receivables: string;
  payables: string;
  expenseByCategory: { category: string; amount: string }[];
  recentExpenses: {
    expenseNumber: string;
    expenseDate: string;
    vendorName: string;
    category: string;
    totalAmount: string;
  }[];
}

export interface CustomersReportData {
  range: ReportDateRange;
  basis: "Customer Order Ledger (LTV)";
  totalCustomers: number;
  activeCustomersInRange: number;
  repeatCustomerRatePercent: string;
  customers: {
    id: string;
    code: string;
    name: string;
    phone: string;
    ordersCount: number;
    lifetimeValue: string;
    averageOrderValue: string;
  }[];
}

export interface EventsReportData {
  range: ReportDateRange;
  basis: "Settled Event P&L Ledger";
  settledCount: number;
  totalRevenue: string;
  totalCogs: string;
  totalExpenses: string;
  totalNetProfit: string;
  events: {
    eventId: string;
    eventCode: string;
    eventName: string;
    revenue: string;
    cogs: string;
    wastagePercent: string;
    expenses: string;
    netProfit: string;
    variance: string;
  }[];
}
