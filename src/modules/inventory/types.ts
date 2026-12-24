export type InventoryItemType =
  | "raw_material"
  | "dairy"
  | "chocolate"
  | "dry_ingredient"
  | "fruit"
  | "packaging"
  | "consumable"
  | "semi_finished"
  | "finished_good";

export type StockMovementType =
  | "opening"
  | "receipt"
  | "issue"
  | "transfer_in"
  | "transfer_out"
  | "adjustment_in"
  | "adjustment_out"
  | "production_consume"
  | "production_output"
  | "wastage"
  | "expiry_write_off"
  | "return_in"
  | "return_out";

export interface InventoryCategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface InventoryUnitRow {
  id: string;
  code: string;
  name: string;
  unitType: "weight" | "volume" | "count" | "pack";
  isBase: boolean;
  isActive: boolean;
}

export interface UnitConversionRow {
  id: string;
  inventoryItemId: string | null;
  fromUnitId: string;
  fromUnitCode: string;
  toUnitId: string;
  toUnitCode: string;
  factor: string;
}

export interface InventoryItemRow {
  id: string;
  categoryId: string | null;
  categoryName: string;
  name: string;
  sku: string;
  itemType: InventoryItemType;
  baseUnitId: string;
  baseUnitCode: string;
  linkedProductId: string | null;
  currentQty: string;
  reservedQty: string;
  availableQty: string;
  reorderLevel: string;
  minStock: string;
  maxStock: string | null;
  lastPurchaseCost: string;
  avgUnitCost: string;
  gstRatePercent: string;
  storageLocation: string;
  trackBatches: boolean;
  trackExpiry: boolean;
  isActive: boolean;
  isLowStock: boolean;
  stockValue: string;
}

export interface InventoryBatchRow {
  id: string;
  locationId: string;
  inventoryItemId: string;
  itemName: string;
  itemSku: string;
  unitCode: string;
  batchNumber: string;
  manufacturingDate: string | null;
  expiryDate: string | null;
  receivedDate: string;
  initialQty: string;
  remainingQty: string;
  unitCost: string;
  batchValue: string;
  status: "active" | "depleted" | "expired" | "quarantined";
  daysToExpiry: number | null;
}

export interface StockMovementRow {
  id: string;
  inventoryItemId: string;
  itemName: string;
  itemSku: string;
  batchNumber: string | null;
  movementType: StockMovementType;
  direction: "in" | "out";
  quantity: string;
  unitCode: string;
  unitCost: string;
  totalCost: string;
  balanceAfter: string;
  referenceType: string | null;
  referenceNumber: string | null;
  reason: string;
  isNegativeOverride: boolean;
  createdAt: string;
}

export interface StockCountRow {
  id: string;
  countNumber: string;
  status: "draft" | "in_progress" | "completed" | "cancelled";
  countDate: string;
  notes: string;
  itemCount: number;
  createdAt: string;
}

export interface InventorySummaryStats {
  totalItems: number;
  activeItems: number;
  lowStockCount: number;
  expiringSoonCount: number;
  expiredBatchCount: number;
  totalStockValue: string;
  recentMovementCount: number;
}
