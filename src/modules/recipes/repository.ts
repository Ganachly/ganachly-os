import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculateRecipeCosting } from "./costing";
import type {
  RecipeCostOverrideRow,
  RecipeCostSnapshotRow,
  RecipeDetailData,
  RecipeIngredientLine,
  RecipeSummaryRow,
  RecipeVersionRow,
} from "./types";

function resolveConversionFactor(
  conversions: readonly {
    inventory_item_id: string | null;
    from_unit_id: string;
    to_unit_id: string;
    factor: number;
  }[],
  itemId: string,
  fromUnitId: string,
  toUnitId: string
): string {
  if (fromUnitId === toUnitId) return "1";
  const itemDirect = conversions.find(
    (c) =>
      c.inventory_item_id === itemId &&
      c.from_unit_id === fromUnitId &&
      c.to_unit_id === toUnitId
  );
  if (itemDirect) return String(itemDirect.factor);
  const globalDirect = conversions.find(
    (c) =>
      c.inventory_item_id == null &&
      c.from_unit_id === fromUnitId &&
      c.to_unit_id === toUnitId
  );
  if (globalDirect) return String(globalDirect.factor);
  const itemRev = conversions.find(
    (c) =>
      c.inventory_item_id === itemId &&
      c.from_unit_id === toUnitId &&
      c.to_unit_id === fromUnitId
  );
  if (itemRev && itemRev.factor > 0) return String(1 / Number(itemRev.factor));
  const globalRev = conversions.find(
    (c) =>
      c.inventory_item_id == null &&
      c.from_unit_id === toUnitId &&
      c.to_unit_id === fromUnitId
  );
  if (globalRev && globalRev.factor > 0) return String(1 / Number(globalRev.factor));
  return "1";
}

export async function listRecipes(businessId: string): Promise<RecipeSummaryRow[]> {
  const supabase = await createServerSupabaseClient();
  const [{ data: recipes }, { data: conversions }, { data: overrides }] = await Promise.all([
    supabase
      .from("recipes")
      .select(
        "id, product_id, name, code, description, current_version_id, is_active, updated_at, products(name, selling_price)"
      )
      .eq("business_id", businessId)
      .order("name", { ascending: true }),
    supabase
      .from("unit_conversions")
      .select("inventory_item_id, from_unit_id, to_unit_id, factor")
      .eq("business_id", businessId),
    supabase
      .from("recipe_cost_overrides")
      .select("recipe_version_id, overridden_unit_cost, created_at")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false }),
  ]);

  const versionIds = (recipes ?? [])
    .map((r) => r.current_version_id)
    .filter((id): id is string => Boolean(id));

  let versionsById = new Map<
    string,
    {
      version_number: number;
      version_label: string;
      yield_qty: number;
      yield_unit_code: string;
      labor_cost_per_batch: number;
      packaging_cost_per_batch: number;
      overhead_cost_per_batch: number;
      ingredients: RecipeIngredientLine[];
    }
  >();

  if (versionIds.length > 0) {
    const [{ data: versions }, { data: ingredients }] = await Promise.all([
      supabase
        .from("recipe_versions")
        .select(
          "id, version_number, version_label, yield_qty, labor_cost_per_batch, packaging_cost_per_batch, overhead_cost_per_batch, inventory_units!recipe_versions_yield_unit_id_fkey(code)"
        )
        .in("id", versionIds),
      supabase
        .from("recipe_ingredients")
        .select(
          "id, recipe_version_id, inventory_item_id, quantity, unit_id, wastage_percent, is_packaging, notes, inventory_items(name, sku, base_unit_id, avg_unit_cost, inventory_units!inventory_items_base_unit_id_fkey(code)), inventory_units!recipe_ingredients_unit_id_fkey(code)"
        )
        .in("recipe_version_id", versionIds)
        .order("sort_order", { ascending: true }),
    ]);

    const ingByVersion = new Map<string, RecipeIngredientLine[]>();
    for (const ing of ingredients ?? []) {
      const item = ing.inventory_items as {
        name: string;
        sku: string;
        base_unit_id: string;
        avg_unit_cost: number;
        inventory_units: { code: string } | null;
      } | null;
      const line: RecipeIngredientLine = {
        id: ing.id,
        inventoryItemId: ing.inventory_item_id,
        itemName: item?.name ?? "Unknown",
        itemSku: item?.sku ?? "",
        baseUnitId: item?.base_unit_id ?? ing.unit_id,
        baseUnitCode: item?.inventory_units?.code ?? "",
        avgUnitCost: String(item?.avg_unit_cost ?? 0),
        quantity: String(ing.quantity),
        unitId: ing.unit_id,
        unitCode: (ing.inventory_units as { code: string } | null)?.code ?? "",
        conversionFactor: resolveConversionFactor(
          conversions ?? [],
          ing.inventory_item_id,
          ing.unit_id,
          item?.base_unit_id ?? ing.unit_id
        ),
        wastagePercent: String(ing.wastage_percent),
        isPackaging: ing.is_packaging,
        notes: ing.notes,
      };
      const list = ingByVersion.get(ing.recipe_version_id) ?? [];
      list.push(line);
      ingByVersion.set(ing.recipe_version_id, list);
    }

    versionsById = new Map(
      (versions ?? []).map((v) => [
        v.id,
        {
          version_number: v.version_number,
          version_label: v.version_label,
          yield_qty: v.yield_qty,
          yield_unit_code: (v.inventory_units as { code: string } | null)?.code ?? "",
          labor_cost_per_batch: v.labor_cost_per_batch,
          packaging_cost_per_batch: v.packaging_cost_per_batch,
          overhead_cost_per_batch: v.overhead_cost_per_batch,
          ingredients: ingByVersion.get(v.id) ?? [],
        },
      ])
    );
  }

  return (recipes ?? []).map((r) => {
    const product = r.products as { name: string; selling_price: number } | null;
    const ver = r.current_version_id ? versionsById.get(r.current_version_id) : undefined;
    const latestOverride = r.current_version_id
      ? (overrides ?? []).find((o) => o.recipe_version_id === r.current_version_id)
      : undefined;

    let batchCost = "0.00";
    let unitCost = "0.0000";
    let margin: string | null = null;

    if (ver) {
      const calc = calculateRecipeCosting({
        yieldQty: ver.yield_qty,
        laborCostPerBatch: ver.labor_cost_per_batch,
        packagingCostPerBatch: ver.packaging_cost_per_batch,
        overheadCostPerBatch: ver.overhead_cost_per_batch,
        sellingPricePerUnit: product?.selling_price ?? null,
        ingredients: ver.ingredients.map((i) => ({
          inventoryItemId: i.inventoryItemId,
          itemName: i.itemName,
          quantity: i.quantity,
          unitCode: i.unitCode,
          baseUnitCode: i.baseUnitCode,
          conversionFactor: i.conversionFactor,
          avgUnitCost: i.avgUnitCost,
          wastagePercent: i.wastagePercent,
          isPackaging: i.isPackaging,
        })),
      });
      batchCost = calc.totalBatchCost;
      unitCost = calc.costPerUnit;
      margin = calc.grossMarginPercent;
    }

    return {
      id: r.id,
      productId: r.product_id,
      productName: product?.name ?? null,
      sellingPrice: product?.selling_price != null ? String(product.selling_price) : null,
      name: r.name,
      code: r.code,
      description: r.description,
      currentVersionId: r.current_version_id,
      currentVersionNumber: ver?.version_number ?? null,
      currentVersionLabel: ver?.version_label ?? null,
      yieldQty: ver ? String(ver.yield_qty) : null,
      yieldUnitCode: ver?.yield_unit_code ?? null,
      ingredientCount: ver?.ingredients.length ?? 0,
      calculatedBatchCost: batchCost,
      calculatedUnitCost: unitCost,
      grossMarginPercent: margin,
      latestOverrideUnitCost: latestOverride
        ? String(latestOverride.overridden_unit_cost)
        : null,
      isActive: r.is_active,
      updatedAt: r.updated_at,
    };
  });
}

export async function getRecipeDetail(
  businessId: string,
  recipeId: string
): Promise<RecipeDetailData | null> {
  const supabase = await createServerSupabaseClient();
  const { data: recipe } = await supabase
    .from("recipes")
    .select(
      "id, product_id, name, code, description, current_version_id, is_active, products(name, selling_price)"
    )
    .eq("business_id", businessId)
    .eq("id", recipeId)
    .maybeSingle();

  if (!recipe) return null;

  const [{ data: versions }, { data: conversions }, { data: snapshots }, { data: overrides }] =
    await Promise.all([
      supabase
        .from("recipe_versions")
        .select(
          "id, recipe_id, version_number, version_label, status, yield_qty, yield_unit_id, portion_size, instructions, baking_temp_c, baking_duration_minutes, cooling_time_minutes, labor_time_minutes, labor_cost_per_batch, packaging_cost_per_batch, overhead_cost_per_batch, shelf_life_hours, storage_instructions, equipment_notes, change_notes, created_at, inventory_units!recipe_versions_yield_unit_id_fkey(code)"
        )
        .eq("business_id", businessId)
        .eq("recipe_id", recipeId)
        .order("version_number", { ascending: false }),
      supabase
        .from("unit_conversions")
        .select("inventory_item_id, from_unit_id, to_unit_id, factor")
        .eq("business_id", businessId),
      supabase
        .from("recipe_cost_snapshots")
        .select(
          "id, recipe_id, recipe_version_id, production_batch_id, snapshot_type, yield_qty, ingredient_cost, packaging_cost, labor_cost, overhead_cost, total_batch_cost, cost_per_unit, selling_price_snapshot, created_at"
        )
        .eq("business_id", businessId)
        .eq("recipe_id", recipeId)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("recipe_cost_overrides")
        .select(
          "id, recipe_id, recipe_version_id, calculated_unit_cost, overridden_unit_cost, reason, created_at"
        )
        .eq("business_id", businessId)
        .eq("recipe_id", recipeId)
        .order("created_at", { ascending: false }),
    ]);

  const verIds = (versions ?? []).map((v) => v.id);
  const ingMap = new Map<string, RecipeIngredientLine[]>();

  if (verIds.length > 0) {
    const { data: ingredients } = await supabase
      .from("recipe_ingredients")
      .select(
        "id, recipe_version_id, inventory_item_id, quantity, unit_id, wastage_percent, is_packaging, notes, sort_order, inventory_items(name, sku, base_unit_id, avg_unit_cost, inventory_units!inventory_items_base_unit_id_fkey(code)), inventory_units!recipe_ingredients_unit_id_fkey(code)"
      )
      .in("recipe_version_id", verIds)
      .order("sort_order", { ascending: true });

    for (const ing of ingredients ?? []) {
      const item = ing.inventory_items as {
        name: string;
        sku: string;
        base_unit_id: string;
        avg_unit_cost: number;
        inventory_units: { code: string } | null;
      } | null;
      const line: RecipeIngredientLine = {
        id: ing.id,
        inventoryItemId: ing.inventory_item_id,
        itemName: item?.name ?? "Unknown",
        itemSku: item?.sku ?? "",
        baseUnitId: item?.base_unit_id ?? ing.unit_id,
        baseUnitCode: item?.inventory_units?.code ?? "",
        avgUnitCost: String(item?.avg_unit_cost ?? 0),
        quantity: String(ing.quantity),
        unitId: ing.unit_id,
        unitCode: (ing.inventory_units as { code: string } | null)?.code ?? "",
        conversionFactor: resolveConversionFactor(
          conversions ?? [],
          ing.inventory_item_id,
          ing.unit_id,
          item?.base_unit_id ?? ing.unit_id
        ),
        wastagePercent: String(ing.wastage_percent),
        isPackaging: ing.is_packaging,
        notes: ing.notes,
      };
      const arr = ingMap.get(ing.recipe_version_id) ?? [];
      arr.push(line);
      ingMap.set(ing.recipe_version_id, arr);
    }
  }

  const product = recipe.products as { name: string; selling_price: number } | null;

  return {
    id: recipe.id,
    productId: recipe.product_id,
    productName: product?.name ?? null,
    sellingPrice: product?.selling_price != null ? String(product.selling_price) : null,
    name: recipe.name,
    code: recipe.code,
    description: recipe.description,
    currentVersionId: recipe.current_version_id,
    isActive: recipe.is_active,
    versions: (versions ?? []).map((v): RecipeVersionRow => ({
      id: v.id,
      recipeId: v.recipe_id,
      versionNumber: v.version_number,
      versionLabel: v.version_label,
      status: v.status as RecipeVersionRow["status"],
      yieldQty: String(v.yield_qty),
      yieldUnitId: v.yield_unit_id,
      yieldUnitCode: (v.inventory_units as { code: string } | null)?.code ?? "",
      portionSize: v.portion_size,
      instructions: v.instructions,
      bakingTempC: v.baking_temp_c != null ? String(v.baking_temp_c) : null,
      bakingDurationMinutes: v.baking_duration_minutes,
      coolingTimeMinutes: v.cooling_time_minutes,
      laborTimeMinutes: v.labor_time_minutes,
      laborCostPerBatch: String(v.labor_cost_per_batch),
      packagingCostPerBatch: String(v.packaging_cost_per_batch),
      overheadCostPerBatch: String(v.overhead_cost_per_batch),
      shelfLifeHours: v.shelf_life_hours,
      storageInstructions: v.storage_instructions,
      equipmentNotes: v.equipment_notes,
      changeNotes: v.change_notes,
      createdAt: v.created_at,
      ingredients: ingMap.get(v.id) ?? [],
    })),
    snapshots: (snapshots ?? []).map((s): RecipeCostSnapshotRow => ({
      id: s.id,
      recipeId: s.recipe_id,
      recipeVersionId: s.recipe_version_id,
      productionBatchId: s.production_batch_id,
      snapshotType: s.snapshot_type as RecipeCostSnapshotRow["snapshotType"],
      yieldQty: String(s.yield_qty),
      ingredientCost: String(s.ingredient_cost),
      packagingCost: String(s.packaging_cost),
      laborCost: String(s.labor_cost),
      overheadCost: String(s.overhead_cost),
      totalBatchCost: String(s.total_batch_cost),
      costPerUnit: String(s.cost_per_unit),
      sellingPriceSnapshot:
        s.selling_price_snapshot != null ? String(s.selling_price_snapshot) : null,
      createdAt: s.created_at,
    })),
    overrides: (overrides ?? []).map((o): RecipeCostOverrideRow => ({
      id: o.id,
      recipeId: o.recipe_id,
      recipeVersionId: o.recipe_version_id,
      calculatedUnitCost: String(o.calculated_unit_cost),
      overriddenUnitCost: String(o.overridden_unit_cost),
      reason: o.reason,
      createdAt: o.created_at,
    })),
  };
}

export async function listAllRecipeVersions(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("recipe_versions")
    .select(
      "id, recipe_id, version_number, version_label, status, yield_qty, change_notes, created_at, recipes!recipe_versions_recipe_id_fkey(name, code), inventory_units!recipe_versions_yield_unit_id_fkey(code)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((v) => ({
    id: v.id,
    recipeId: v.recipe_id,
    recipeName: (v.recipes as { name: string; code: string } | null)?.name ?? "Unknown",
    recipeCode: (v.recipes as { name: string; code: string } | null)?.code ?? "",
    versionNumber: v.version_number,
    versionLabel: v.version_label,
    status: v.status,
    yieldQty: String(v.yield_qty),
    yieldUnitCode: (v.inventory_units as { code: string } | null)?.code ?? "",
    changeNotes: v.change_notes,
    createdAt: v.created_at,
  }));
}
