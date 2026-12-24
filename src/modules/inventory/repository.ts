import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import { computeDaysToExpiry } from "./fefo";
import type {
  InventoryBatchRow,
  InventoryCategoryRow,
  InventoryItemRow,
  InventorySummaryStats,
  InventoryUnitRow,
  StockCountRow,
  StockMovementRow,
  UnitConversionRow,
} from "./types";

export async function listInventoryCategories(
  businessId: string
): Promise<InventoryCategoryRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("inventory_categories")
    .select("id, name, slug, description, sort_order, is_active")
    .eq("business_id", businessId)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data ?? []).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    sortOrder: c.sort_order,
    isActive: c.is_active,
  }));
}

export async function listInventoryUnits(
  businessId: string
): Promise<InventoryUnitRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("inventory_units")
    .select("id, code, name, unit_type, is_base, is_active")
    .eq("business_id", businessId)
    .order("unit_type", { ascending: true })
    .order("code", { ascending: true });

  return (data ?? []).map((u) => ({
    id: u.id,
    code: u.code,
    name: u.name,
    unitType: u.unit_type as InventoryUnitRow["unitType"],
    isBase: u.is_base,
    isActive: u.is_active,
  }));
}

export async function listUnitConversions(
  businessId: string
): Promise<UnitConversionRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("unit_conversions")
    .select(
      "id, inventory_item_id, from_unit_id, to_unit_id, factor, from_unit:inventory_units!unit_conversions_from_unit_id_fkey(code), to_unit:inventory_units!unit_conversions_to_unit_id_fkey(code)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => ({
    id: row.id,
    inventoryItemId: row.inventory_item_id,
    fromUnitId: row.from_unit_id,
    fromUnitCode: (row.from_unit as { code: string } | null)?.code ?? "",
    toUnitId: row.to_unit_id,
    toUnitCode: (row.to_unit as { code: string } | null)?.code ?? "",
    factor: String(row.factor),
  }));
}

export async function listInventoryItems(
  businessId: string,
  filters?: { search?: string; categoryId?: string; itemType?: string; lowStockOnly?: boolean }
): Promise<InventoryItemRow[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("inventory_items")
    .select(
      "id, category_id, name, sku, item_type, base_unit_id, linked_product_id, current_qty, reserved_qty, reorder_level, min_stock, max_stock, last_purchase_cost, avg_unit_cost, gst_rate_percent, storage_location, track_batches, track_expiry, is_active, inventory_categories(name), inventory_units!inventory_items_base_unit_id_fkey(code)"
    )
    .eq("business_id", businessId)
    .order("name", { ascending: true });

  if (filters?.categoryId && filters.categoryId !== "all") {
    query = query.eq("category_id", filters.categoryId);
  }
  if (filters?.itemType && filters.itemType !== "all") {
    query = query.eq("item_type", filters.itemType);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%`);
  }

  const { data } = await query;
  const rows = (data ?? []).map((row) => {
    const curr = roundQty(row.current_qty);
    const resv = roundQty(row.reserved_qty);
    const reorder = roundQty(row.reorder_level);
    const avgCost = roundQty(row.avg_unit_cost);
    const avail = roundQty(curr.minus(resv));
    const isLow = row.is_active && curr.lessThanOrEqualTo(reorder);
    const value = curr.greaterThan(0) ? roundMoney(curr.times(avgCost)) : toDecimal(0);

    return {
      id: row.id,
      categoryId: row.category_id,
      categoryName:
        (row.inventory_categories as { name: string } | null)?.name ?? "Uncategorised",
      name: row.name,
      sku: row.sku,
      itemType: row.item_type as InventoryItemRow["itemType"],
      baseUnitId: row.base_unit_id,
      baseUnitCode:
        (row.inventory_units as { code: string } | null)?.code ?? "",
      linkedProductId: row.linked_product_id,
      currentQty: curr.toFixed(4),
      reservedQty: resv.toFixed(4),
      availableQty: avail.toFixed(4),
      reorderLevel: reorder.toFixed(4),
      minStock: roundQty(row.min_stock).toFixed(4),
      maxStock: row.max_stock != null ? roundQty(row.max_stock).toFixed(4) : null,
      lastPurchaseCost: roundQty(row.last_purchase_cost).toFixed(4),
      avgUnitCost: avgCost.toFixed(4),
      gstRatePercent: String(row.gst_rate_percent),
      storageLocation: row.storage_location,
      trackBatches: row.track_batches,
      trackExpiry: row.track_expiry,
      isActive: row.is_active,
      isLowStock: isLow,
      stockValue: value.toFixed(2),
    };
  });

  if (filters?.lowStockOnly) {
    return rows.filter((r) => r.isLowStock);
  }
  return rows;
}

export async function listInventoryBatches(
  businessId: string,
  filters?: { itemId?: string; status?: string; expiringWithinDays?: number }
): Promise<InventoryBatchRow[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("inventory_batches")
    .select(
      "id, location_id, inventory_item_id, batch_number, manufacturing_date, expiry_date, received_date, initial_qty, remaining_qty, unit_cost, status, inventory_items(name, sku, inventory_units!inventory_items_base_unit_id_fkey(code))"
    )
    .eq("business_id", businessId)
    .order("expiry_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);

  if (filters?.itemId && filters.itemId !== "all") {
    query = query.eq("inventory_item_id", filters.itemId);
  }
  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  const { data } = await query;
  const rows: InventoryBatchRow[] = (data ?? []).map((b) => {
    const item = b.inventory_items as {
      name: string;
      sku: string;
      inventory_units: { code: string } | null;
    } | null;
    const rem = roundQty(b.remaining_qty);
    const cost = roundQty(b.unit_cost);
    const days = computeDaysToExpiry(b.expiry_date);
    return {
      id: b.id,
      locationId: b.location_id,
      inventoryItemId: b.inventory_item_id,
      itemName: item?.name ?? "Unknown Item",
      itemSku: item?.sku ?? "",
      unitCode: item?.inventory_units?.code ?? "",
      batchNumber: b.batch_number,
      manufacturingDate: b.manufacturing_date,
      expiryDate: b.expiry_date,
      receivedDate: b.received_date,
      initialQty: roundQty(b.initial_qty).toFixed(4),
      remainingQty: rem.toFixed(4),
      unitCost: cost.toFixed(4),
      batchValue: roundMoney(rem.times(cost)).toFixed(2),
      status: b.status as InventoryBatchRow["status"],
      daysToExpiry: days,
    };
  });

  if (filters?.expiringWithinDays != null) {
    return rows.filter(
      (b) =>
        b.status === "active" &&
        toDecimal(b.remainingQty).greaterThan(0) &&
        b.daysToExpiry != null &&
        b.daysToExpiry <= filters.expiringWithinDays!
    );
  }
  return rows;
}

export async function listStockMovements(
  businessId: string,
  limit = 100
): Promise<StockMovementRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("stock_movements")
    .select(
      "id, inventory_item_id, movement_type, direction, quantity, unit_cost, total_cost, balance_after, reference_type, reference_number, reason, is_negative_override, created_at, inventory_items(name, sku), inventory_units!stock_movements_unit_id_fkey(code), inventory_batches(batch_number)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((m) => ({
    id: m.id,
    inventoryItemId: m.inventory_item_id,
    itemName: (m.inventory_items as { name: string; sku: string } | null)?.name ?? "Unknown",
    itemSku: (m.inventory_items as { name: string; sku: string } | null)?.sku ?? "",
    batchNumber: (m.inventory_batches as { batch_number: string } | null)?.batch_number ?? null,
    movementType: m.movement_type as StockMovementRow["movementType"],
    direction: m.direction as "in" | "out",
    quantity: roundQty(m.quantity).toFixed(4),
    unitCode: (m.inventory_units as { code: string } | null)?.code ?? "",
    unitCost: roundQty(m.unit_cost).toFixed(4),
    totalCost: roundMoney(m.total_cost).toFixed(2),
    balanceAfter: roundQty(m.balance_after).toFixed(4),
    referenceType: m.reference_type,
    referenceNumber: m.reference_number,
    reason: m.reason,
    isNegativeOverride: m.is_negative_override,
    createdAt: m.created_at,
  }));
}

export async function listStockCounts(
  businessId: string
): Promise<StockCountRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("stock_counts")
    .select("id, count_number, status, count_date, notes, created_at, stock_count_items(id)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(50);

  return (data ?? []).map((c) => ({
    id: c.id,
    countNumber: c.count_number,
    status: c.status as StockCountRow["status"],
    countDate: c.count_date,
    notes: c.notes,
    itemCount: Array.isArray(c.stock_count_items) ? c.stock_count_items.length : 0,
    createdAt: c.created_at,
  }));
}

export async function getInventorySummaryStats(
  businessId: string
): Promise<InventorySummaryStats> {
  const [items, batches, movements] = await Promise.all([
    listInventoryItems(businessId),
    listInventoryBatches(businessId, { status: "active" }),
    listStockMovements(businessId, 50),
  ]);

  let totalValue = toDecimal(0);
  let activeItems = 0;
  let lowStockCount = 0;
  for (const it of items) {
    if (it.isActive) activeItems += 1;
    if (it.isLowStock) lowStockCount += 1;
    totalValue = totalValue.plus(toDecimal(it.stockValue));
  }

  let expiringSoonCount = 0;
  let expiredBatchCount = 0;
  for (const b of batches) {
    if (toDecimal(b.remainingQty).lessThanOrEqualTo(0)) continue;
    if (b.daysToExpiry != null) {
      if (b.daysToExpiry < 0) expiredBatchCount += 1;
      else if (b.daysToExpiry <= 14) expiringSoonCount += 1;
    }
  }

  return {
    totalItems: items.length,
    activeItems,
    lowStockCount,
    expiringSoonCount,
    expiredBatchCount,
    totalStockValue: roundMoney(totalValue).toFixed(2),
    recentMovementCount: movements.length,
  };
}
