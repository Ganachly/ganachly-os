import { MODULE_CONTRACTS, type ModuleContract } from "@/config/modules-meta";

export {
  listAssets,
  getAssetDetail,
  listAssetMaintenance,
  listAssetDepreciation,
} from "./repository";
export { calculateMonthlyDepreciation } from "./depreciation";
export { AssetsClient } from "./components/AssetsClient";
export { MaintenanceClient } from "./components/MaintenanceClient";
export { DepreciationClient } from "./components/DepreciationClient";
export type {
  AssetCategory,
  AssetCondition,
  AssetStatus,
  DepreciationMethod,
  MaintenanceType,
  MaintenanceStatus,
  AssetRow,
  AssetMaintenanceRow,
  AssetDepreciationRow,
  AssetDetailData,
} from "./types";

/**
 * Public entrypoint for the "Assets & Equipment" module.
 * Other modules MUST import strictly from "@/modules/assets".
 */
export const moduleContract: ModuleContract = MODULE_CONTRACTS["assets"]!;
export type { ModuleContract };
