"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { subMoney } from "@/lib/decimal";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import { closeShiftSchema, openShiftSchema } from "./schemas";

export async function openShiftAction(
  input: unknown
): Promise<ActionResult<{ shiftId: string; shiftNumber: string }>> {
  try {
    const ctx = await requirePermission("pos.shift_manage");
    const parsed = openShiftSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid opening cash amount." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data: existing } = await supabase
      .from("pos_shifts")
      .select("id")
      .eq("business_id", ctx.businessId)
      .eq("status", "open")
      .limit(1)
      .maybeSingle();

    if (existing) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: "A cash shift is already open. Close it first." },
      };
    }

    let locId = ctx.defaultLocationId;
    if (!locId) {
      const { data: loc } = await supabase
        .from("locations")
        .select("id")
        .eq("business_id", ctx.businessId)
        .eq("is_default", true)
        .limit(1)
        .maybeSingle();
      locId = loc?.id ?? null;
    }
    if (!locId) {
      return { ok: false, error: { code: "CONFLICT", message: "No default location found." } };
    }

    const shiftNumber = `SHF-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const { data, error } = await supabase
      .from("pos_shifts")
      .insert({
        business_id: ctx.businessId,
        location_id: locId,
        shift_number: shiftNumber,
        opened_by: ctx.userId,
        status: "open",
        opening_cash: parsed.data.openingCash,
        expected_cash: parsed.data.openingCash,
        notes: parsed.data.notes,
      })
      .select("id, shift_number")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not open shift." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "pos",
      action: "shift_opened",
      entityType: "pos_shift",
      entityId: data.id,
      afterData: { shift_number: data.shift_number, opening_cash: parsed.data.openingCash },
    });

    revalidatePath("/pos");
    revalidatePath("/pos/shifts");
    return { ok: true, data: { shiftId: data.id, shiftNumber: data.shift_number } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function closeShiftAction(
  input: unknown
): Promise<ActionResult<{ cashVariance: string }>> {
  try {
    const ctx = await requirePermission("pos.shift_manage");
    const parsed = closeShiftSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid counted cash amount." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data: shift } = await supabase
      .from("pos_shifts")
      .select("id, expected_cash, status")
      .eq("id", parsed.data.shiftId)
      .eq("business_id", ctx.businessId)
      .maybeSingle();

    if (!shift || shift.status !== "open") {
      return { ok: false, error: { code: "CONFLICT", message: "Shift is not open." } };
    }

    const variance = subMoney(parsed.data.countedCash, String(shift.expected_cash)).toFixed(2);
    const { error } = await supabase
      .from("pos_shifts")
      .update({
        status: "closed",
        counted_cash: parsed.data.countedCash,
        cash_variance: Number(variance),
        closed_by: ctx.userId,
        closed_at: new Date().toISOString(),
        notes: parsed.data.notes,
      })
      .eq("id", shift.id)
      .eq("business_id", ctx.businessId);

    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: "Could not close shift." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "pos",
      action: "shift_closed",
      entityType: "pos_shift",
      entityId: shift.id,
      severity: Number(variance) === 0 ? "info" : "warning",
      afterData: {
        expected_cash: shift.expected_cash,
        counted_cash: parsed.data.countedCash,
        cash_variance: variance,
      },
    });

    revalidatePath("/pos");
    revalidatePath("/pos/shifts");
    return { ok: true, data: { cashVariance: variance } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
