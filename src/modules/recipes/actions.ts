"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  costOverrideSchema,
  createRecipeSchema,
  createRecipeVersionSchema,
} from "./schemas";

function revalidateRecipePaths(recipeId?: string) {
  revalidatePath("/recipes");
  revalidatePath("/recipes/costing");
  revalidatePath("/recipes/versions");
  if (recipeId) revalidatePath(`/recipes/${recipeId}`);
  revalidatePath("/production");
  revalidatePath("/production/batches");
}

export async function createRecipeAction(
  input: unknown
): Promise<ActionResult<{ recipeId: string; versionId: string }>> {
  try {
    const ctx = await requirePermission("recipes.manage");
    const parsed = createRecipeSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the recipe details and ingredients.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: recipe, error: recipeErr } = await supabase
      .from("recipes")
      .insert({
        business_id: ctx.businessId,
        product_id: parsed.data.productId || null,
        name: parsed.data.name,
        code: parsed.data.code.toUpperCase(),
        description: parsed.data.description,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (recipeErr || !recipe) {
      return {
        ok: false,
        error: {
          code: "CONFLICT",
          message: recipeErr?.message ?? "Could not create recipe.",
        },
      };
    }

    const { data: version, error: verErr } = await supabase
      .from("recipe_versions")
      .insert({
        business_id: ctx.businessId,
        recipe_id: recipe.id,
        version_number: 1,
        version_label: parsed.data.versionLabel || "v1.0",
        status: "active",
        yield_qty: Number(parsed.data.yieldQty),
        yield_unit_id: parsed.data.yieldUnitId,
        portion_size: parsed.data.portionSize,
        instructions: parsed.data.instructions,
        baking_temp_c: parsed.data.bakingTempC ? Number(parsed.data.bakingTempC) : null,
        baking_duration_minutes: parsed.data.bakingDurationMinutes ?? null,
        cooling_time_minutes: parsed.data.coolingTimeMinutes ?? null,
        labor_time_minutes: parsed.data.laborTimeMinutes ?? 0,
        labor_cost_per_batch: Number(parsed.data.laborCostPerBatch || 0),
        packaging_cost_per_batch: Number(parsed.data.packagingCostPerBatch || 0),
        overhead_cost_per_batch: Number(parsed.data.overheadCostPerBatch || 0),
        shelf_life_hours: parsed.data.shelfLifeHours ?? null,
        storage_instructions: parsed.data.storageInstructions,
        equipment_notes: parsed.data.equipmentNotes,
        change_notes: parsed.data.changeNotes || "Initial version",
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (verErr || !version) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: verErr?.message ?? "Could not create recipe version." },
      };
    }

    const { error: ingErr } = await supabase.from("recipe_ingredients").insert(
      parsed.data.ingredients.map((ing, idx) => ({
        business_id: ctx.businessId,
        recipe_version_id: version.id,
        inventory_item_id: ing.inventoryItemId,
        quantity: Number(ing.quantity),
        unit_id: ing.unitId,
        wastage_percent: Number(ing.wastagePercent || 0),
        is_packaging: ing.isPackaging,
        notes: ing.notes,
        sort_order: idx + 1,
      }))
    );

    if (ingErr) {
      return { ok: false, error: { code: "CONFLICT", message: ingErr.message } };
    }

    await supabase
      .from("recipes")
      .update({ current_version_id: version.id })
      .eq("id", recipe.id);

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "recipes",
      action: "create_recipe",
      entityType: "recipe",
      entityId: recipe.id,
      afterData: { code: parsed.data.code, name: parsed.data.name, versionId: version.id },
    });

    revalidateRecipePaths(recipe.id);
    return { ok: true, data: { recipeId: recipe.id, versionId: version.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createRecipeVersionAction(
  input: unknown
): Promise<ActionResult<{ versionId: string; versionNumber: number }>> {
  try {
    const ctx = await requirePermission("recipes.manage");
    const parsed = createRecipeVersionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the new version fields.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: latest } = await supabase
      .from("recipe_versions")
      .select("version_number")
      .eq("business_id", ctx.businessId)
      .eq("recipe_id", parsed.data.recipeId)
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextNumber = (latest?.version_number ?? 0) + 1;

    const { data: version, error: verErr } = await supabase
      .from("recipe_versions")
      .insert({
        business_id: ctx.businessId,
        recipe_id: parsed.data.recipeId,
        version_number: nextNumber,
        version_label: parsed.data.versionLabel || `v${nextNumber}.0`,
        status: parsed.data.setAsCurrent ? "active" : "draft",
        yield_qty: Number(parsed.data.yieldQty),
        yield_unit_id: parsed.data.yieldUnitId,
        portion_size: parsed.data.portionSize,
        instructions: parsed.data.instructions,
        baking_temp_c: parsed.data.bakingTempC ? Number(parsed.data.bakingTempC) : null,
        baking_duration_minutes: parsed.data.bakingDurationMinutes ?? null,
        cooling_time_minutes: parsed.data.coolingTimeMinutes ?? null,
        labor_time_minutes: parsed.data.laborTimeMinutes ?? 0,
        labor_cost_per_batch: Number(parsed.data.laborCostPerBatch || 0),
        packaging_cost_per_batch: Number(parsed.data.packagingCostPerBatch || 0),
        overhead_cost_per_batch: Number(parsed.data.overheadCostPerBatch || 0),
        shelf_life_hours: parsed.data.shelfLifeHours ?? null,
        storage_instructions: parsed.data.storageInstructions,
        equipment_notes: parsed.data.equipmentNotes,
        change_notes: parsed.data.changeNotes || `Version ${nextNumber}`,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (verErr || !version) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: verErr?.message ?? "Could not create version." },
      };
    }

    const { error: ingErr } = await supabase.from("recipe_ingredients").insert(
      parsed.data.ingredients.map((ing, idx) => ({
        business_id: ctx.businessId,
        recipe_version_id: version.id,
        inventory_item_id: ing.inventoryItemId,
        quantity: Number(ing.quantity),
        unit_id: ing.unitId,
        wastage_percent: Number(ing.wastagePercent || 0),
        is_packaging: ing.isPackaging,
        notes: ing.notes,
        sort_order: idx + 1,
      }))
    );

    if (ingErr) {
      return { ok: false, error: { code: "CONFLICT", message: ingErr.message } };
    }

    if (parsed.data.setAsCurrent) {
      await supabase
        .from("recipes")
        .update({ current_version_id: version.id })
        .eq("id", parsed.data.recipeId)
        .eq("business_id", ctx.businessId);
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "recipes",
      action: "create_recipe_version",
      entityType: "recipe_version",
      entityId: version.id,
      afterData: { recipeId: parsed.data.recipeId, versionNumber: nextNumber, changeNotes: parsed.data.changeNotes },
    });

    revalidateRecipePaths(parsed.data.recipeId);
    return { ok: true, data: { versionId: version.id, versionNumber: nextNumber } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordCostOverrideAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("recipes.cost_override");
    const parsed = costOverrideSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please provide the override cost and reason (min 5 chars).",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("recipe_cost_overrides")
      .insert({
        business_id: ctx.businessId,
        recipe_id: parsed.data.recipeId,
        recipe_version_id: parsed.data.recipeVersionId,
        calculated_unit_cost: Number(parsed.data.calculatedUnitCost),
        overridden_unit_cost: Number(parsed.data.overriddenUnitCost),
        reason: parsed.data.reason,
        overridden_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Override failed." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "recipes",
      action: "cost_override",
      entityType: "recipe_cost_override",
      entityId: data.id,
      severity: "warning",
      afterData: parsed.data,
    });

    revalidateRecipePaths(parsed.data.recipeId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
