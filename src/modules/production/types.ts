export type ProductionBatchStatus =
  | "planned"
  | "approved"
  | "ingredients_reserved"
  | "in_progress"
  | "quality_check"
  | "completed"
  | "rejected"
  | "cancelled";

export type ProductionTaskStatus = "pending" | "in_progress" | "completed" | "skipped";

export interface ProductionPlanRow {
  id: string;
  planNumber: string;
  planDate: string;
  shiftLabel: string;
  status: "draft" | "approved" | "in_progress" | "completed" | "cancelled";
  notes: string;
  batchCount: number;
  createdAt: string;
}

export interface ProductionBatchRow {
  id: string;
  batchNumber: string;
  planId: string | null;
  recipeId: string;
  recipeName: string;
  recipeCode: string;
  recipeVersionNumber: number;
  finishedItemId: string | null;
  finishedItemName: string | null;
  status: ProductionBatchStatus;
  scaleFactor: string;
  plannedOutputQty: string;
  actualOutputQty: string;
  rejectedQty: string;
  plannedCost: string;
  actualCost: string;
  actualUnitCost: string;
  scheduledDate: string;
  startedAt: string | null;
  completedAt: string | null;
  notes: string;
}

export interface ProductionTaskRow {
  id: string;
  productionBatchId: string;
  batchNumber: string;
  recipeName: string;
  title: string;
  stage: "prep" | "mixing" | "baking" | "cooling" | "finishing" | "packaging" | "qc";
  status: ProductionTaskStatus;
  sortOrder: number;
  completedAt: string | null;
  notes: string;
}

export interface QualityCheckRow {
  id: string;
  productionBatchId: string;
  batchNumber: string;
  recipeName: string;
  checkStatus: "pass" | "fail" | "conditional";
  appearanceScore: number | null;
  tasteScore: number | null;
  textureScore: number | null;
  weightCheckOk: boolean;
  tempCheckOk: boolean;
  notes: string;
  checkedAt: string;
}

export interface WastageRecordRow {
  id: string;
  inventoryItemId: string;
  itemName: string;
  itemSku: string;
  unitCode: string;
  productionBatchId: string | null;
  batchNumber: string | null;
  wastageType: "spoilage" | "expiry" | "burnt" | "damaged" | "quality_reject" | "handling_loss" | "other";
  quantity: string;
  unitCost: string;
  estimatedLoss: string;
  reason: string;
  createdAt: string;
}

export interface ProductionSummaryStats {
  activeBatches: number;
  completedBatches: number;
  pendingTasks: number;
  qcPassedCount: number;
  qcFailedCount: number;
  totalWastageLoss: string;
}
