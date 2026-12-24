import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listProductionPlans,
  listProductionBatches,
  listProductionTasks,
  listQualityChecks,
  listWastageRecords,
  getProductionSummaryStats,
} from "./repository";
export { ProductionPlansClient } from "./components/ProductionPlansClient";
export { ProductionBatchesClient } from "./components/ProductionBatchesClient";
export { ProductionTasksClient } from "./components/ProductionTasksClient";
export { QualityChecksClient } from "./components/QualityChecksClient";
export { WastageClient } from "./components/WastageClient";
export type {
  ProductionBatchStatus,
  ProductionTaskStatus,
  ProductionPlanRow,
  ProductionBatchRow,
  ProductionTaskRow,
  QualityCheckRow,
  WastageRecordRow,
  ProductionSummaryStats,
} from "./types";

export const moduleContract: ModuleContract = MODULE_CONTRACTS["production"]!;
export type { ModuleContract };
