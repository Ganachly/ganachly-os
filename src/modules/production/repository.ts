import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import type {
  ProductionBatchRow,
  ProductionPlanRow,
  ProductionSummaryStats,
  ProductionTaskRow,
  QualityCheckRow,
  WastageRecordRow,
} from "./types";

export async function listProductionPlans(
  businessId: string
): Promise<ProductionPlanRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("production_plans")
    .select("id, plan_number, plan_date, shift_label, status, notes, created_at, production_batches(id)")
    .eq("business_id", businessId)
    .order("plan_date", { ascending: false })
    .limit(50);

  return (data ?? []).map((p) => ({
    id: p.id,
    planNumber: p.plan_number,
    planDate: p.plan_date,
    shiftLabel: p.shift_label,
    status: p.status as ProductionPlanRow["status"],
    notes: p.notes,
    batchCount: Array.isArray(p.production_batches) ? p.production_batches.length : 0,
    createdAt: p.created_at,
  }));
}

export async function listProductionBatches(
  businessId: string
): Promise<ProductionBatchRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("production_batches")
    .select(
      "id, batch_number, plan_id, recipe_id, finished_item_id, status, scale_factor, planned_output_qty, actual_output_qty, rejected_qty, planned_cost, actual_cost, actual_unit_cost, scheduled_date, started_at, completed_at, notes, recipes!production_batches_recipe_id_fkey(name, code), recipe_versions!production_batches_recipe_version_id_fkey(version_number), inventory_items!production_batches_finished_item_id_fkey(name)"
    )
    .eq("business_id", businessId)
    .order("scheduled_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((b) => ({
    id: b.id,
    batchNumber: b.batch_number,
    planId: b.plan_id,
    recipeId: b.recipe_id,
    recipeName: (b.recipes as { name: string; code: string } | null)?.name ?? "Unknown Recipe",
    recipeCode: (b.recipes as { name: string; code: string } | null)?.code ?? "",
    recipeVersionNumber:
      (b.recipe_versions as { version_number: number } | null)?.version_number ?? 1,
    finishedItemId: b.finished_item_id,
    finishedItemName: (b.inventory_items as { name: string } | null)?.name ?? null,
    status: b.status as ProductionBatchRow["status"],
    scaleFactor: roundQty(b.scale_factor).toFixed(2),
    plannedOutputQty: roundQty(b.planned_output_qty).toFixed(2),
    actualOutputQty: roundQty(b.actual_output_qty).toFixed(2),
    rejectedQty: roundQty(b.rejected_qty).toFixed(2),
    plannedCost: roundMoney(b.planned_cost).toFixed(2),
    actualCost: roundMoney(b.actual_cost).toFixed(2),
    actualUnitCost: roundQty(b.actual_unit_cost).toFixed(4),
    scheduledDate: b.scheduled_date,
    startedAt: b.started_at,
    completedAt: b.completed_at,
    notes: b.notes,
  }));
}

export async function listProductionTasks(
  businessId: string
): Promise<ProductionTaskRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("production_tasks")
    .select(
      "id, production_batch_id, title, stage, status, sort_order, completed_at, notes, production_batches!production_tasks_production_batch_id_fkey(batch_number, recipes!production_batches_recipe_id_fkey(name))"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .order("sort_order", { ascending: true })
    .limit(150);

  return (data ?? []).map((t) => {
    const batch = t.production_batches as {
      batch_number: string;
      recipes: { name: string } | null;
    } | null;
    return {
      id: t.id,
      productionBatchId: t.production_batch_id,
      batchNumber: batch?.batch_number ?? "",
      recipeName: batch?.recipes?.name ?? "",
      title: t.title,
      stage: t.stage as ProductionTaskRow["stage"],
      status: t.status as ProductionTaskRow["status"],
      sortOrder: t.sort_order,
      completedAt: t.completed_at,
      notes: t.notes,
    };
  });
}

export async function listQualityChecks(
  businessId: string
): Promise<QualityCheckRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("quality_checks")
    .select(
      "id, production_batch_id, check_status, appearance_score, taste_score, texture_score, weight_check_ok, temp_check_ok, notes, checked_at, production_batches!quality_checks_production_batch_id_fkey(batch_number, recipes!production_batches_recipe_id_fkey(name))"
    )
    .eq("business_id", businessId)
    .order("checked_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((q) => {
    const batch = q.production_batches as {
      batch_number: string;
      recipes: { name: string } | null;
    } | null;
    return {
      id: q.id,
      productionBatchId: q.production_batch_id,
      batchNumber: batch?.batch_number ?? "",
      recipeName: batch?.recipes?.name ?? "",
      checkStatus: q.check_status as QualityCheckRow["checkStatus"],
      appearanceScore: q.appearance_score,
      tasteScore: q.taste_score,
      textureScore: q.texture_score,
      weightCheckOk: q.weight_check_ok,
      tempCheckOk: q.temp_check_ok,
      notes: q.notes,
      checkedAt: q.checked_at,
    };
  });
}

export async function listWastageRecords(
  businessId: string
): Promise<WastageRecordRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("wastage_records")
    .select(
      "id, inventory_item_id, production_batch_id, wastage_type, quantity, unit_cost, estimated_loss, reason, created_at, inventory_items!wastage_records_inventory_item_id_fkey(name, sku), inventory_units!wastage_records_unit_id_fkey(code), production_batches!wastage_records_production_batch_id_fkey(batch_number)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((w) => {
    const item = w.inventory_items as { name: string; sku: string } | null;
    return {
      id: w.id,
      inventoryItemId: w.inventory_item_id,
      itemName: item?.name ?? "Unknown",
      itemSku: item?.sku ?? "",
      unitCode: (w.inventory_units as { code: string } | null)?.code ?? "",
      productionBatchId: w.production_batch_id,
      batchNumber:
        (w.production_batches as { batch_number: string } | null)?.batch_number ?? null,
      wastageType: w.wastage_type as WastageRecordRow["wastageType"],
      quantity: roundQty(w.quantity).toFixed(4),
      unitCost: roundQty(w.unit_cost).toFixed(4),
      estimatedLoss: roundMoney(w.estimated_loss).toFixed(2),
      reason: w.reason,
      createdAt: w.created_at,
    };
  });
}

export async function getProductionSummaryStats(
  businessId: string
): Promise<ProductionSummaryStats> {
  const [batches, tasks, checks, wastage] = await Promise.all([
    listProductionBatches(businessId),
    listProductionTasks(businessId),
    listQualityChecks(businessId),
    listWastageRecords(businessId),
  ]);

  let totalWastageLoss = toDecimal(0);
  for (const w of wastage) {
    totalWastageLoss = totalWastageLoss.plus(toDecimal(w.estimatedLoss));
  }

  return {
    activeBatches: batches.filter(
      (b) => !["completed", "cancelled", "rejected"].includes(b.status)
    ).length,
    completedBatches: batches.filter((b) => b.status === "completed").length,
    pendingTasks: tasks.filter(
      (t) => t.status === "pending" || t.status === "in_progress"
    ).length,
    qcPassedCount: checks.filter((c) => c.checkStatus === "pass").length,
    qcFailedCount: checks.filter((c) => c.checkStatus === "fail").length,
    totalWastageLoss: roundMoney(totalWastageLoss).toFixed(2),
  };
}
