"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, requirePermission, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  completeProductionBatchSchema,
  createProductionBatchSchema,
  createProductionPlanSchema,
  qualityCheckSchema,
  recordWastageSchema,
  updateBatchStatusSchema,
  updateTaskStatusSchema,
} from "./schemas";

function revalidateProductionPaths() {
  revalidatePath("/production");
  revalidatePath("/production/planning");
  revalidatePath("/production/batches");
  revalidatePath("/production/tasks");
  revalidatePath("/production/quality");
  revalidatePath("/production/wastage");
  revalidatePath("/inventory");
  revalidatePath("/inventory/batches");
  revalidatePath("/inventory/movements");
  revalidatePath("/recipes");
}

export async function createProductionPlanAction(
  input: unknown
): Promise<ActionResult<{ planId: string; planNumber: string }>> {
  try {
    const ctx = await requirePermission("production.plan");
    const parsed = createProductionPlanSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the plan details." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: loc } = await supabase
      .from("locations")
      .select("id")
      .eq("business_id", ctx.businessId)
      .eq("is_default", true)
      .limit(1)
      .maybeSingle();

    if (!loc) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Default location not found." } };
    }

    const dateTag = parsed.data.planDate.replace(/-/g, "");
    const suffix = Math.floor(Math.random() * 900 + 100);
    const planNumber = `PLN-${dateTag}-${suffix}`;

    const { data, error } = await supabase
      .from("production_plans")
      .insert({
        business_id: ctx.businessId,
        location_id: loc.id,
        plan_number: planNumber,
        plan_date: parsed.data.planDate,
        shift_label: parsed.data.shiftLabel,
        status: "approved",
        notes: parsed.data.notes,
        created_by: ctx.userId,
        approved_by: ctx.userId,
      })
      .select("id, plan_number")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to create plan." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "production",
      action: "create_plan",
      entityType: "production_plan",
      entityId: data.id,
      afterData: { planNumber: data.plan_number, planDate: parsed.data.planDate },
    });

    revalidateProductionPaths();
    return { ok: true, data: { planId: data.id, planNumber: data.plan_number } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createProductionBatchAction(
  input: unknown
): Promise<ActionResult<{ batchId: string; batchNumber: string; duplicate: boolean }>> {
  try {
    await requirePermission("production.plan");
    const parsed = createProductionBatchSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the batch parameters.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_create_production_batch", {
      p_payload: {
        plan_id: parsed.data.planId || null,
        recipe_id: parsed.data.recipeId,
        finished_item_id: parsed.data.finishedItemId || null,
        scale_factor: Number(parsed.data.scaleFactor),
        reserve_ingredients: parsed.data.reserveIngredients,
        scheduled_date: parsed.data.scheduledDate,
        notes: parsed.data.notes,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { batch_id: string; batch_number: string; duplicate: boolean };
    revalidateProductionPaths();
    return {
      ok: true,
      data: {
        batchId: res.batch_id,
        batchNumber: res.batch_number,
        duplicate: Boolean(res.duplicate),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateProductionBatchStatusAction(
  input: unknown
): Promise<ActionResult<{ ok: true }>> {
  try {
    const ctx = await requirePermission("production.execute");
    const parsed = updateBatchStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid status." } };
    }

    const supabase = await createServerSupabaseClient();
    const patch =
      parsed.data.status === "in_progress"
        ? { status: parsed.data.status, started_at: new Date().toISOString() }
        : { status: parsed.data.status };

    const { error } = await supabase
      .from("production_batches")
      .update(patch)
      .eq("id", parsed.data.batchId)
      .eq("business_id", ctx.businessId);

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    revalidateProductionPaths();
    return { ok: true, data: { ok: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function completeProductionBatchAction(
  input: unknown
): Promise<ActionResult<{ batchId: string; actualCost: string; actualUnitCost: string }>> {
  try {
    await requirePermission("production.execute");
    const parsed = completeProductionBatchSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please provide valid actual output quantity." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_complete_production_batch", {
      p_payload: {
        production_batch_id: parsed.data.productionBatchId,
        actual_output_qty: Number(parsed.data.actualOutputQty),
        rejected_qty: Number(parsed.data.rejectedQty || 0),
        finished_expiry_date: parsed.data.finishedExpiryDate || null,
        notes: parsed.data.notes,
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as {
      batch_id: string;
      actual_cost: number;
      actual_unit_cost: number;
    };
    revalidateProductionPaths();
    return {
      ok: true,
      data: {
        batchId: res.batch_id,
        actualCost: String(res.actual_cost ?? 0),
        actualUnitCost: String(res.actual_unit_cost ?? 0),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateProductionTaskStatusAction(
  input: unknown
): Promise<ActionResult<{ ok: true }>> {
  try {
    const ctx = await requirePermission("production.execute");
    const parsed = updateTaskStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid task status." } };
    }

    const supabase = await createServerSupabaseClient();
    const patch =
      parsed.data.status === "in_progress"
        ? { status: parsed.data.status, started_at: new Date().toISOString() }
        : parsed.data.status === "completed"
        ? { status: parsed.data.status, completed_at: new Date().toISOString() }
        : { status: parsed.data.status };

    const { error } = await supabase
      .from("production_tasks")
      .update(patch)
      .eq("id", parsed.data.taskId)
      .eq("business_id", ctx.businessId);

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    revalidateProductionPaths();
    return { ok: true, data: { ok: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordQualityCheckAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("production.qc");
    const parsed = qualityCheckSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the quality check details." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("quality_checks")
      .insert({
        business_id: ctx.businessId,
        production_batch_id: parsed.data.productionBatchId,
        checked_by: ctx.userId,
        check_status: parsed.data.checkStatus,
        appearance_score: parsed.data.appearanceScore ?? null,
        taste_score: parsed.data.tasteScore ?? null,
        texture_score: parsed.data.textureScore ?? null,
        weight_check_ok: parsed.data.weightCheckOk,
        temp_check_ok: parsed.data.tempCheckOk,
        notes: parsed.data.notes,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "QC save failed." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "production",
      action: "quality_check",
      entityType: "quality_check",
      entityId: data.id,
      afterData: { batchId: parsed.data.productionBatchId, status: parsed.data.checkStatus },
    });

    revalidateProductionPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordWastageAction(
  input: unknown
): Promise<ActionResult<{ wastageId: string; estimatedLoss: string }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "production.execute") &&
      !userHasPermission(ctx, "production.qc") &&
      !userHasPermission(ctx, "inventory.adjust")
    ) {
      throw new ForbiddenError(
        "Missing required permission to record wastage.",
        "production"
      );
    }
    const parsed = recordWastageSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the wastage fields.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_record_wastage", {
      p_payload: {
        inventory_item_id: parsed.data.inventoryItemId,
        production_batch_id: parsed.data.productionBatchId || null,
        wastage_type: parsed.data.wastageType,
        quantity: Number(parsed.data.quantity),
        unit_id: parsed.data.unitId || null,
        reason: parsed.data.reason,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { wastage_id: string; estimated_loss: number };
    revalidateProductionPaths();
    return {
      ok: true,
      data: {
        wastageId: res.wastage_id,
        estimatedLoss: String(res.estimated_loss ?? 0),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
