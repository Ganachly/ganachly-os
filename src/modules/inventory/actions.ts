"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  inventoryCategorySchema,
  inventoryItemSchema,
  postStockMovementSchema,
  unitConversionSchema,
} from "./schemas";

function revalidateInventoryPaths() {
  revalidatePath("/inventory");
  revalidatePath("/inventory/items");
  revalidatePath("/inventory/categories");
  revalidatePath("/inventory/batches");
  revalidatePath("/inventory/movements");
  revalidatePath("/inventory/adjustments");
  revalidatePath("/inventory/expiry");
  revalidatePath("/inventory/reports");
  revalidatePath("/recipes");
}

export async function saveInventoryCategoryAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("inventory.receive");
    const parsed = inventoryCategorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the category details.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const payload = {
      business_id: ctx.businessId,
      name: parsed.data.name,
      slug: parsed.data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      description: parsed.data.description,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    };

    if (parsed.data.id) {
      const { error } = await supabase
        .from("inventory_categories")
        .update(payload)
        .eq("id", parsed.data.id)
        .eq("business_id", ctx.businessId);
      if (error) {
        return { ok: false, error: { code: "CONFLICT", message: error.message } };
      }
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "inventory",
        action: "update_category",
        entityType: "inventory_category",
        entityId: parsed.data.id,
        afterData: payload,
      });
      revalidateInventoryPaths();
      return { ok: true, data: { id: parsed.data.id } };
    }

    const { data, error } = await supabase
      .from("inventory_categories")
      .insert(payload)
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: error?.message ?? "Could not create category." },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "inventory",
      action: "create_category",
      entityType: "inventory_category",
      entityId: data.id,
      afterData: payload,
    });
    revalidateInventoryPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function saveInventoryItemAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("inventory.receive");
    const parsed = inventoryItemSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the inventory item fields.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const payload = {
      business_id: ctx.businessId,
      category_id: parsed.data.categoryId || null,
      name: parsed.data.name,
      sku: parsed.data.sku.toUpperCase(),
      item_type: parsed.data.itemType,
      base_unit_id: parsed.data.baseUnitId,
      linked_product_id: parsed.data.linkedProductId || null,
      reorder_level: Number(parsed.data.reorderLevel || 0),
      min_stock: Number(parsed.data.minStock || 0),
      max_stock: parsed.data.maxStock ? Number(parsed.data.maxStock) : null,
      gst_rate_percent: Number(parsed.data.gstRatePercent || 0),
      storage_location: parsed.data.storageLocation,
      track_batches: parsed.data.trackBatches,
      track_expiry: parsed.data.trackExpiry,
      is_active: parsed.data.isActive,
      notes: parsed.data.notes,
    };

    if (parsed.data.id) {
      const { error } = await supabase
        .from("inventory_items")
        .update(payload)
        .eq("id", parsed.data.id)
        .eq("business_id", ctx.businessId);
      if (error) {
        return { ok: false, error: { code: "CONFLICT", message: error.message } };
      }
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "inventory",
        action: "update_item",
        entityType: "inventory_item",
        entityId: parsed.data.id,
        afterData: payload,
      });
      revalidateInventoryPaths();
      return { ok: true, data: { id: parsed.data.id } };
    }

    const { data, error } = await supabase
      .from("inventory_items")
      .insert(payload)
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: error?.message ?? "Could not create item." },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "inventory",
      action: "create_item",
      entityType: "inventory_item",
      entityId: data.id,
      afterData: payload,
    });
    revalidateInventoryPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function postStockMovementAction(
  input: unknown
): Promise<
  ActionResult<{
    movementId: string;
    balanceAfter: string;
    totalCost: string;
    duplicate: boolean;
  }>
> {
  try {
    const parsed = postStockMovementSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the stock movement details.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const mType = parsed.data.movementType;
    if (mType === "adjustment_in" || mType === "adjustment_out") {
      await requirePermission("inventory.adjust");
    } else if (mType === "issue" || mType === "return_out") {
      await requirePermission("inventory.issue");
    } else {
      await requirePermission("inventory.receive");
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_post_stock_movement", {
      p_payload: {
        inventory_item_id: parsed.data.inventoryItemId,
        movement_type: parsed.data.movementType,
        quantity: Number(parsed.data.quantity),
        unit_id: parsed.data.unitId || null,
        unit_cost: parsed.data.unitCost ? Number(parsed.data.unitCost) : null,
        batch_id: parsed.data.batchId || null,
        batch_number: parsed.data.batchNumber || null,
        manufacturing_date: parsed.data.manufacturingDate || null,
        expiry_date: parsed.data.expiryDate || null,
        reason: parsed.data.reason,
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as {
      movement_id: string;
      balance_after: number;
      total_cost: number;
      duplicate: boolean;
    };

    revalidateInventoryPaths();
    return {
      ok: true,
      data: {
        movementId: res.movement_id,
        balanceAfter: String(res.balance_after),
        totalCost: String(res.total_cost),
        duplicate: Boolean(res.duplicate),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addUnitConversionAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("inventory.receive");
    const parsed = unitConversionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the conversion values.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    if (parsed.data.fromUnitId === parsed.data.toUnitId) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Source and target units must be different.",
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("unit_conversions")
      .insert({
        business_id: ctx.businessId,
        inventory_item_id: parsed.data.inventoryItemId || null,
        from_unit_id: parsed.data.fromUnitId,
        to_unit_id: parsed.data.toUnitId,
        factor: Number(parsed.data.factor),
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: error?.message ?? "Conversion already exists." },
      };
    }

    revalidateInventoryPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
