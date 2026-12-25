export type DashboardRangePreset =
  | "today"
  | "yesterday"
  | "this_week"
  | "this_month"
  | "prev_month"
  | "fy"
  | "custom";

export interface DashboardDateRange {
  preset: DashboardRangePreset;
  from: string;
  to: string;
  label: string;
}

export type WidgetResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export interface SalesKpiData {
  todaySales: string;
  todayOrders: number;
  periodSales: string;
  periodOrders: number;
  monthSales: string;
  fySales: string;
  averageOrderValue: string;
  byChannel: { name: string; revenue: number }[];
  byPaymentMethod: { name: string; amount: number }[];
}

export interface FinanceKpiData {
  totalExpenses: string;
  estimatedCogs: string;
  grossProfit: string;
  netProfit: string;
  receivables: string;
  payables: string;
  cashCollected: string;
  upiCollected: string;
  bankCollected: string;
}

export interface OrdersProductionKpiData {
  pendingOrders: number;
  inProductionOrders: number;
  completedOrders: number;
  todayProductionBatches: number;
  openProductionBatches: number;
}

export interface InventoryAlertsData {
  lowStockCount: number;
  lowStockItems: { id: string; name: string; currentQty: string; reorderLevel: string }[];
  expiringCount: number;
  expiringBatches: { batchNumber: string; itemName: string; expiryDate: string }[];
}

export interface ProductPerformanceData {
  topProducts: { name: string; qtySold: string; revenue: string }[];
  slowProducts: { name: string; sku: string; qtySold: string }[];
}

export interface RecentActivityItem {
  id: string;
  module: string;
  action: string;
  actorEmail: string;
  createdAt: string;
}

export interface DashboardPreferencesData {
  hiddenWidgets: string[];
  defaultRange: DashboardRangePreset;
}

export const DASHBOARD_WIDGETS: { id: string; label: string }[] = [
  { id: "sales_kpis", label: "Sales & Order KPIs" },
  { id: "finance_kpis", label: "Profit, Cash & Dues" },
  { id: "charts", label: "Channel & Payment Charts" },
  { id: "orders_production", label: "Orders & Production Plan" },
  { id: "inventory_alerts", label: "Low-Stock & Expiry Alerts" },
  { id: "product_perf", label: "Top & Slow Products" },
  { id: "recent_activity", label: "Recent Activity" },
];
