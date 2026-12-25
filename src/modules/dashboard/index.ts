import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export { resolveDashboardDateRange } from "./date-filters";
export {
  getDashboardPreferences,
  loadSalesKpis,
  loadFinanceKpis,
  loadOrdersProductionKpis,
  loadInventoryAlerts,
  loadProductPerformance,
  loadRecentActivity,
} from "./repository";
export { DashboardToolbar } from "./components/DashboardToolbar";
export { DashboardCharts } from "./components/DashboardCharts";
export type {
  DashboardRangePreset,
  DashboardDateRange,
  WidgetResult,
  SalesKpiData,
  FinanceKpiData,
  OrdersProductionKpiData,
  InventoryAlertsData,
  ProductPerformanceData,
  RecentActivityItem,
  DashboardPreferencesData,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["dashboard"]!;
export type { ModuleContract };
