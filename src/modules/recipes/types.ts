export interface RecipeSummaryRow {
  id: string;
  productId: string | null;
  productName: string | null;
  sellingPrice: string | null;
  name: string;
  code: string;
  description: string;
  currentVersionId: string | null;
  currentVersionNumber: number | null;
  currentVersionLabel: string | null;
  yieldQty: string | null;
  yieldUnitCode: string | null;
  ingredientCount: number;
  calculatedBatchCost: string;
  calculatedUnitCost: string;
  grossMarginPercent: string | null;
  latestOverrideUnitCost: string | null;
  isActive: boolean;
  updatedAt: string;
}

export interface RecipeIngredientLine {
  id: string;
  inventoryItemId: string;
  itemName: string;
  itemSku: string;
  baseUnitId: string;
  baseUnitCode: string;
  avgUnitCost: string;
  quantity: string;
  unitId: string;
  unitCode: string;
  conversionFactor: string;
  wastagePercent: string;
  isPackaging: boolean;
  notes: string;
}

export interface RecipeVersionRow {
  id: string;
  recipeId: string;
  recipeName?: string;
  recipeCode?: string;
  versionNumber: number;
  versionLabel: string;
  status: "draft" | "active" | "archived";
  yieldQty: string;
  yieldUnitId: string;
  yieldUnitCode: string;
  portionSize: string;
  instructions: string;
  bakingTempC: string | null;
  bakingDurationMinutes: number | null;
  coolingTimeMinutes: number | null;
  laborTimeMinutes: number;
  laborCostPerBatch: string;
  packagingCostPerBatch: string;
  overheadCostPerBatch: string;
  shelfLifeHours: number | null;
  storageInstructions: string;
  equipmentNotes: string;
  changeNotes: string;
  createdAt: string;
  ingredients: RecipeIngredientLine[];
}

export interface RecipeCostSnapshotRow {
  id: string;
  recipeId: string;
  recipeVersionId: string;
  productionBatchId: string | null;
  snapshotType: "version_baseline" | "production_actual" | "manual_snapshot";
  yieldQty: string;
  ingredientCost: string;
  packagingCost: string;
  laborCost: string;
  overheadCost: string;
  totalBatchCost: string;
  costPerUnit: string;
  sellingPriceSnapshot: string | null;
  createdAt: string;
}

export interface RecipeCostOverrideRow {
  id: string;
  recipeId: string;
  recipeVersionId: string;
  calculatedUnitCost: string;
  overriddenUnitCost: string;
  reason: string;
  createdAt: string;
}

export interface RecipeDetailData {
  id: string;
  productId: string | null;
  productName: string | null;
  sellingPrice: string | null;
  name: string;
  code: string;
  description: string;
  currentVersionId: string | null;
  isActive: boolean;
  versions: RecipeVersionRow[];
  snapshots: RecipeCostSnapshotRow[];
  overrides: RecipeCostOverrideRow[];
}
