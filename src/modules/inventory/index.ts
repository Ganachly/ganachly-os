import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listInventoryCategories,
  listInventoryUnits,
  listUnitConversions,
  listInventoryItems,
  listInventoryBatches,
  listStockMovements,
  listStockCounts,
  getInventorySummaryStats,
} from "./repository";
export {
  allocateFefoBatches,
  computeDaysToExpiry,
  computeWeightedAverageCost,
} from "./fefo";
export { InventoryItemsClient } from "./components/InventoryItemsClient";
export { InventoryCategoriesClient } from "./components/InventoryCategoriesClient";
export { StockAdjustmentForm } from "./components/StockAdjustmentForm";
export type {
  InventoryItemType,
  StockMovementType,
  InventoryCategoryRow,
  InventoryUnitRow,
  UnitConversionRow,
  InventoryItemRow,
  InventoryBatchRow,
  StockMovementRow,
  StockCountRow,
  InventorySummaryStats,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["inventory"]!;
export type { ModuleContract };
