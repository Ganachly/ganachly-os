export type AssetCategory =
  | "oven"
  | "mixer"
  | "refrigeration"
  | "display"
  | "furniture"
  | "pos_hardware"
  | "vehicle"
  | "kitchen_equipment"
  | "other";

export type AssetCondition = "excellent" | "good" | "fair" | "needs_repair" | "disposed";
export type AssetStatus = "active" | "under_maintenance" | "retired" | "disposed";
export type DepreciationMethod = "straight_line" | "wdv" | "none";
export type MaintenanceType =
  | "preventive"
  | "repair"
  | "calibration"
  | "cleaning"
  | "warranty_service";
export type MaintenanceStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

export interface AssetRow {
  id: string;
  assetCode: string;
  name: string;
  assetCategory: AssetCategory;
  brandModel: string;
  serialNumber: string;
  purchaseDate: string;
  purchasePrice: string;
  warrantyExpiryDate: string | null;
  condition: AssetCondition;
  status: AssetStatus;
  depreciationMethod: DepreciationMethod;
  usefulLifeMonths: number;
  salvageValue: string;
  annualDepreciationRate: string;
  accumulatedDepreciation: string;
  currentBookValue: string;
  maintenanceIntervalDays: number | null;
  nextMaintenanceDate: string | null;
  notes: string;
}

export interface AssetMaintenanceRow {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  maintenanceType: MaintenanceType;
  scheduledDate: string;
  completedDate: string | null;
  vendorName: string;
  technicianName: string;
  cost: string;
  status: MaintenanceStatus;
  nextDueDate: string | null;
  notes: string;
}

export interface AssetDepreciationRow {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  periodYear: number;
  periodMonth: number;
  financialYear: string;
  method: "straight_line" | "wdv";
  openingBookValue: string;
  depreciationAmount: string;
  closingBookValue: string;
  createdAt: string;
}

export interface AssetDetailData extends AssetRow {
  maintenance: AssetMaintenanceRow[];
  depreciationEntries: AssetDepreciationRow[];
}
