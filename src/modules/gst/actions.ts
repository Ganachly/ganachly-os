"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import { taxRateSchema, updateItcEligibilitySchema } from "./schemas";

function revalidateGstPaths() {
  revalidatePath("/gst");
  revalidatePath("/gst/sales-register");
  revalidatePath("/gst/purchase-register");
  revalidatePath("/gst/input-tax-credit");
  revalidatePath("/gst/output-tax");
  revalidatePath("/gst/gstr1");
  revalidatePath("/gst/gstr3b");
  revalidatePath("/gst/reconciliation");
  revalidatePath("/settings/tax");
}

export async function saveTaxRateAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "gst.manage_rates") &&
      !userHasPermission(ctx, "settings.manage")
    ) {
      throw new ForbiddenError("Missing permission to manage tax rates.", "gst");
    }

    const parsed = taxRateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Please review the tax rate fields." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const payload = {
      business_id: ctx.businessId,
      name: parsed.data.name,
      hsn_sac_code: parsed.data.hsnSacCode,
      rate_percent: Number(parsed.data.ratePercent),
      supply_category: parsed.data.supplyCategory,
      effective_from: parsed.data.effectiveFrom,
      is_default: parsed.data.isDefault,
      is_active: parsed.data.isActive,
      notes: parsed.data.notes,
    };

    if (parsed.data.id) {
      const { error } = await supabase
        .from("tax_rates")
        .update(payload)
        .eq("id", parsed.data.id)
        .eq("business_id", ctx.businessId);
      if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
      revalidateGstPaths();
      return { ok: true, data: { id: parsed.data.id } };
    }

    const { data, error } = await supabase
      .from("tax_rates")
      .insert(payload)
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to save rate." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "gst",
      action: "create_tax_rate",
      entityType: "tax_rate",
      entityId: data.id,
      afterData: payload,
    });

    revalidateGstPaths();
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateItcEligibilityAction(
  input: unknown
): Promise<ActionResult<{ ok: true }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "gst.manage_rates") &&
      !userHasPermission(ctx, "finance.post_journal")
    ) {
      throw new ForbiddenError("Missing permission to update ITC eligibility.", "gst");
    }

    const parsed = updateItcEligibilitySchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid ITC update." } };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("supplier_invoices")
      .update({
        itc_eligibility: parsed.data.itcEligibility,
        itc_reason: parsed.data.itcReason,
      })
      .eq("id", parsed.data.supplierInvoiceId)
      .eq("business_id", ctx.businessId);

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "gst",
      action: "update_itc_eligibility",
      entityType: "supplier_invoice",
      entityId: parsed.data.supplierInvoiceId,
      afterData: { itcEligibility: parsed.data.itcEligibility, reason: parsed.data.itcReason },
    });

    revalidateGstPaths();
    return { ok: true, data: { ok: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
