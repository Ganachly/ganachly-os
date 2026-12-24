import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listSuppliers,
  listPurchaseOrders,
  listGoodsReceipts,
  listSupplierInvoices,
  getPurchasingSummaryStats,
} from "./repository";
export { SuppliersClient } from "./components/SuppliersClient";
export { PurchaseOrdersClient } from "./components/PurchaseOrdersClient";
export { GoodsReceivingClient } from "./components/GoodsReceivingClient";
export { SupplierInvoicesClient } from "./components/SupplierInvoicesClient";
export type {
  SupplierRow,
  PurchaseOrderItemRow,
  PurchaseOrderRow,
  GoodsReceiptRow,
  SupplierInvoiceRow,
  PurchasingSummaryStats,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["purchases"]!;
export type { ModuleContract };
