import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";
export {
  listOrders,
  getOrderDetail,
  getOrdersAnalytics,
  listRefunds,
} from "./repository";
export { NewOrderForm } from "./components/NewOrderForm";
export { OrderDetailClient } from "./components/OrderDetailClient";
export { computeOrderTotals } from "./calculations";
export type { OrderSummaryRow, OrderDetailData } from "./types";
export const moduleContract: ModuleContract = MODULE_CONTRACTS["orders"]!;
export type { ModuleContract };
