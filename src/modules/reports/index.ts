import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export { resolveReportDateRange, getIstTodayYmd } from "./date-range";
export {
  getSalesReport,
  getProductsReport,
  getInventoryReport,
  getProductionReport,
  getFinanceReport,
  getCustomersReport,
  getEventsReport,
} from "./repository";
export { ReportToolbar } from "./components/ReportToolbar";
export { ReportBarChart } from "./components/ReportCharts";
export type {
  ReportKind,
  ReportDateRange,
  SalesReportData,
  ProductsReportData,
  InventoryReportData,
  ProductionReportData,
  FinanceReportData,
  CustomersReportData,
  EventsReportData,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["reports"]!;
export type { ModuleContract };
