"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requireApiAuth, requirePermission, userHasPermission } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit";
import { roundMoney, toDecimal } from "@/lib/decimal";
import { ForbiddenError, toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  createEventSchema,
  eventExpenseSchema,
  eventSaleSchema,
  settleEventSchema,
  transferEventStockSchema,
} from "./schemas";

function revalidateEventPaths(eventId?: string) {
  revalidatePath("/events");
  revalidatePath("/events/inventory");
  revalidatePath("/events/settlement");
  revalidatePath("/events/profitability");
  if (eventId) revalidatePath(`/events/${eventId}`);
  revalidatePath("/inventory");
  revalidatePath("/inventory/movements");
}

export async function createEventAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("events.manage");
    const parsed = createEventSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review event details." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data: loc } = await supabase
      .from("locations")
      .select("id")
      .eq("business_id", ctx.businessId)
      .eq("is_default", true)
      .limit(1)
      .maybeSingle();
    if (!loc) return { ok: false, error: { code: "NOT_FOUND", message: "Default location not found." } };

    const { data, error } = await supabase
      .from("events")
      .insert({
        business_id: ctx.businessId,
        location_id: loc.id,
        event_code: parsed.data.eventCode.toUpperCase(),
        name: parsed.data.name,
        venue: parsed.data.venue,
        stall_number: parsed.data.stallNumber,
        start_date: parsed.data.startDate,
        end_date: parsed.data.endDate,
        status: "active",
        budget_amount: Number(parsed.data.budgetAmount || 0),
        notes: parsed.data.notes,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to create event." } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "events",
      action: "create_event",
      entityType: "event",
      entityId: data.id,
      afterData: { code: parsed.data.eventCode, name: parsed.data.name },
    });

    revalidateEventPaths(data.id);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function addEventExpenseAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("events.manage");
    const parsed = eventExpenseSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review expense fields." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("event_expenses")
      .insert({
        business_id: ctx.businessId,
        event_id: parsed.data.eventId,
        expense_type: parsed.data.expenseType,
        expense_date: parsed.data.expenseDate,
        vendor_name: parsed.data.vendorName,
        amount: Number(parsed.data.amount),
        payment_method: parsed.data.paymentMethod,
        description: parsed.data.description,
        created_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to log expense." } };
    }

    revalidateEventPaths(parsed.data.eventId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function transferEventStockAction(
  input: unknown
): Promise<ActionResult<{ transferId: string; duplicate: boolean }>> {
  try {
    const ctx = await requireApiAuth();
    if (
      !userHasPermission(ctx, "events.manage") &&
      !userHasPermission(ctx, "inventory.issue")
    ) {
      throw new ForbiddenError("Missing permission to transfer event stock.", "events");
    }

    const parsed = transferEventStockSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review stock transfer fields." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_transfer_event_stock", {
      p_payload: {
        event_id: parsed.data.eventId,
        inventory_item_id: parsed.data.inventoryItemId,
        quantity: Number(parsed.data.quantity),
        selling_price: Number(parsed.data.sellingPrice || 0),
        idempotency_key: parsed.data.idempotencyKey ?? crypto.randomUUID(),
      },
    });

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    const res = data as { transfer_id: string; duplicate: boolean };
    revalidateEventPaths(parsed.data.eventId);
    return { ok: true, data: { transferId: res.transfer_id, duplicate: Boolean(res.duplicate) } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordEventSaleAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("events.manage");
    const parsed = eventSaleSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review sale fields." } };
    }

    const total = Number(
      roundMoney(toDecimal(parsed.data.quantity).times(toDecimal(parsed.data.unitPrice))).toFixed(2)
    );
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("event_sales")
      .insert({
        business_id: ctx.businessId,
        event_id: parsed.data.eventId,
        sale_date: parsed.data.saleDate,
        item_label: parsed.data.itemLabel,
        quantity: Number(parsed.data.quantity),
        unit_price: Number(parsed.data.unitPrice),
        total_amount: total,
        payment_method: parsed.data.paymentMethod,
        reference_number: parsed.data.referenceNumber,
        recorded_by: ctx.userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      return { ok: false, error: { code: "CONFLICT", message: error?.message ?? "Failed to record sale." } };
    }

    revalidateEventPaths(parsed.data.eventId);
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function settleEventAction(
  input: unknown
): Promise<ActionResult<{ netProfit: string; wastagePercent: string }>> {
  try {
    await requirePermission("events.settle");
    const parsed = settleEventSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Review settlement values." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_settle_event", {
      p_payload: {
        event_id: parsed.data.eventId,
        actual_cash_counted: Number(parsed.data.actualCashCounted || 0),
        actual_upi_received: Number(parsed.data.actualUpiReceived || 0),
        notes: parsed.data.notes,
        transfers: parsed.data.transfers.map((t) => ({
          transfer_id: t.transferId,
          sold_qty: Number(t.soldQty),
          returned_qty: Number(t.returnedQty),
          wasted_qty: Number(t.wastedQty),
        })),
      },
    });

    if (error) return { ok: false, error: { code: "CONFLICT", message: error.message } };
    const res = data as { net_profit: number; wastage_percent: number };
    revalidateEventPaths(parsed.data.eventId);
    return {
      ok: true,
      data: {
        netProfit: String(res.net_profit ?? 0),
        wastagePercent: String(res.wastage_percent ?? 0),
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
