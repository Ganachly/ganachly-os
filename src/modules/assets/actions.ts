"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, requirePermission, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  createMaintenanceSchema,
  postDepreciationSchema,
  saveAssetSchema,
  updateMaintenanceStatusSchema,
} from "./schemas";

function revalidateAssetPaths(assetId?: string) {
  revalidatePath("/assets");
  revalidatePath("/assets/maintenance");
  revalidatePath("/assets/depreciation");
  if (assetId) revalidatePath(`/assets/${assetId}`);
}

export async function saveAssetAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("assets.manage");
    const parsed = saveAssetSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review asset details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;

    if (d.id) {
      const { error } = await supabase
        .from("assets")
        .update({
          asset_code: d.assetCode.toUpperCase(),
          name: d.name,
          asset_category: d.assetCategory,
          brand_model: d.brandModel,
          serial_number: d.serialNumber,
          purchase_date: d.purchaseDate,
          purchase_price: Number(d.purchasePrice),
          warranty_expiry_date: d.warrantyExpiryDate || null,
          condition: d.condition,
          status: d.status,
          depreciation_method: d.depreciationMethod,
          useful_life_months: d.usefulLifeMonths,
          salvage_value: Number(d.salvageValue),
          annual_depreciation_rate: d.annualDepreciationRate,
          maintenance_interval_days: d.maintenanceIntervalDays ?? null,
          next_maintenance_date: d.nextMaintenanceDate || null,
          notes: d.notes,
        })
        .eq("business_id", ctx.businessId)
        .eq("id", d.id);

      if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
      await recordAuditLog({
        businessId: ctx.businessId,
        actorUserId: ctx.userId,
        actorEmail: ctx.email,
        module: "assets",
        action: "update_asset",
        entityType: "asset",
        entityId: d.id,
        afterData: { code: d.assetCode, name: d.name },
      });
      revalidateAssetPaths(d.id);
      return { ok: true, data: { id: d.id } };
    }

    const { data: loc } = await supabase
      .from("locations")
      .select("id")
      .eq("business_id", ctx.businessId)
      .eq("is_default", true)
      .limit(1)
      .maybeSingle();
    if (!loc) return { ok: false, error: { code: "NOT_FOUND", message: "Default location not found." } };

    const { data, error } = await supabase
      .from("assets")
      .insert({
        business_id: ctx.businessId,
        location_id: loc.id,
        asset_code: d.assetCode.toUpperCase(),
        name: d.name,
        asset_category: d.assetCategory,
        brand_model: d.brandModel,
        serial_number: d.serialNumber,
        purchase_date: d.purchaseDate,
        purchase_price: Number(d.purchasePrice),
        warranty_expiry_date: d.warrantyExpiryDate || null,
        condition: d.condition,
        status: d.status,
        depreciation_method: d.depreciationMethod,
        useful_life_months: d.usefulLifeMonths,
        salvage_value: Number(d.salvageValue),
        annual_depreciation_rate: d.annualDepreciationRate,
        maintenance_interval_days: d.maintenanceIntervalDays ?? null,
        next_maintenance_date: d.nextMaintenanceDate || null,
        notes: d.notes,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to create asset." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "assets",
      action: "create_asset",
      entityType: "asset",
      entityId: data.id,
      afterData: { code: d.assetCode, name: d.name, price: d.purchasePrice },
    });
    revalidateAssetPaths(data.id);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createMaintenanceAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("assets.manage");
    const parsed = createMaintenanceSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review maintenance details." } };
    }

    const supabase = await createServerSupabaseClient();
    const d = parsed.data;
    const { data, error } = await supabase
      .from("asset_maintenance")
      .insert({
        business_id: ctx.businessId,
        asset_id: d.assetId,
        maintenance_type: d.maintenanceType,
        scheduled_date: d.scheduledDate,
        completed_date: d.completedDate || null,
        vendor_name: d.vendorName,
        technician_name: d.technicianName,
        cost: Number(d.cost),
        status: d.status,
        next_due_date: d.nextDueDate || null,
        notes: d.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to log maintenance." } };
    }

    if (d.nextDueDate) {
      await supabase
        .from("assets")
        .update({ next_maintenance_date: d.nextDueDate })
        .eq("business_id", ctx.businessId)
        .eq("id", d.assetId);
    }

    revalidateAssetPaths(d.assetId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateMaintenanceStatusAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("assets.manage");
    const parsed = updateMaintenanceStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid maintenance status." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("asset_maintenance")
      .update({
        status: parsed.data.status,
        completed_date: parsed.data.completedDate || null,
      })
      .eq("business_id", ctx.businessId)
      .eq("id", parsed.data.id);

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    revalidateAssetPaths();
    return { ok: true, data: { id: parsed.data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function postAssetDepreciationAction(
  input: unknown
): Promise<ActionResult<{ entryId: string; depreciationAmount: string; closingBookValue: string }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "assets.manage") &&
      !userHasPermission(ctx, "finance.post_journal")
    ) {
      throw new ForbiddenError("Missing permission to post asset depreciation.", "assets");
    }

    const parsed = postDepreciationSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review depreciation period." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_post_asset_depreciation", {
      p_payload: {
        asset_id: parsed.data.assetId,
        period_year: parsed.data.periodYear,
        period_month: parsed.data.periodMonth,
      },
    });

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    const res = data as {
      entry_id: string;
      depreciation_amount: number;
      closing_book_value: number;
    };

    revalidateAssetPaths(parsed.data.assetId);
    return {
      ok: true,
      data: {
        entryId: res.entry_id,
        depreciationAmount: String(res.depreciation_amount ?? 0),
        closingBookValue: String(res.closing_book_value ?? 0),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
