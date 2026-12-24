"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  createOrderSchema,
  recordPaymentSchema,
  refundOrderSchema,
  updateOrderStatusSchema,
} from "./schemas";

export async function createOrderAction(
  input: unknown
): Promise<ActionResult<{ orderId: string; orderNumber: string; duplicate: boolean }>> {
  try {
    await requirePermission("orders.create");
    const parsed = createOrderSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the order fields and items.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_create_order", {
      p_payload: {
        customer_id: parsed.data.customerId || null,
        customer_name: parsed.data.customerName || undefined,
        customer_phone: parsed.data.customerPhone || undefined,
        channel: parsed.data.channel,
        order_status: parsed.data.orderStatus,
        fulfillment_type: parsed.data.fulfillmentType,
        place_of_supply_state_code: parsed.data.placeOfSupplyStateCode,
        scheduled_date: parsed.data.scheduledDate || null,
        scheduled_time: parsed.data.scheduledTime || null,
        discount_amount: Number(parsed.data.discountAmount || 0),
        packaging_charges: Number(parsed.data.packagingCharges || 0),
        delivery_charges: Number(parsed.data.deliveryCharges || 0),
        advance_amount: Number(parsed.data.advanceAmount || 0),
        advance_method: parsed.data.advanceMethod,
        special_instructions: parsed.data.specialInstructions,
        internal_notes: parsed.data.internalNotes,
        idempotency_key: parsed.data.idempotencyKey,
        items: parsed.data.items.map((it) => ({
          product_id: it.productId,
          variant_id: it.variantId || null,
          quantity: it.quantity,
          unit_price: it.unitPrice || null,
          discount_amount: Number(it.discountAmount || 0),
          customization_notes: it.customizationNotes,
        })),
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { order_id: string; order_number: string; duplicate: boolean };
    revalidatePath("/orders");
    revalidatePath("/orders/calendar");
    revalidatePath("/orders/analytics");
    return {
      ok: true,
      data: {
        orderId: res.order_id,
        orderNumber: res.order_number,
        duplicate: res.duplicate,
      },
    };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function recordOrderPaymentAction(
  input: unknown
): Promise<ActionResult<{ paymentNumber: string; duplicate: boolean }>> {
  try {
    await requirePermission("orders.edit");
    const parsed = recordPaymentSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid payment details." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_record_order_payment", {
      p_payload: {
        order_id: parsed.data.orderId,
        amount: parsed.data.amount,
        payment_method: parsed.data.paymentMethod,
        payment_type: parsed.data.paymentType,
        reference_number: parsed.data.referenceNumber,
        notes: parsed.data.notes,
        idempotency_key: parsed.data.idempotencyKey,
      },
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    const res = data as { payment_number: string; duplicate: boolean };
    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/orders");
    return { ok: true, data: { paymentNumber: res.payment_number, duplicate: res.duplicate } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateOrderStatusAction(
  input: unknown
): Promise<ActionResult<{ orderStatus: string }>> {
  try {
    const parsed = updateOrderStatusSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid status." } };
    }
    await requirePermission(
      parsed.data.toStatus === "cancelled" ? "orders.cancel" : "orders.edit"
    );

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.rpc("rpc_update_order_status", {
      p_order_id: parsed.data.orderId,
      p_to_status: parsed.data.toStatus,
      p_reason: parsed.data.reason,
    });

    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }

    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/orders");
    return { ok: true, data: { orderStatus: parsed.data.toStatus } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function generateOrderInvoiceAction(
  orderId: string
): Promise<ActionResult<{ invoiceNumber: string }>> {
  try {
    await requirePermission("orders.edit");
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_generate_order_invoice", {
      p_order_id: orderId,
      p_invoice_type: "tax_invoice",
    });
    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }
    const res = data as { invoice_number: string };
    revalidatePath(`/orders/${orderId}`);
    return { ok: true, data: { invoiceNumber: res.invoice_number } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function refundOrderAction(
  input: unknown
): Promise<ActionResult<{ refundNumber: string }>> {
  try {
    await requirePermission("orders.refund");
    const parsed = refundOrderSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: { code: "VALIDATION_ERROR", message: "Invalid refund details." } };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_process_order_refund", {
      p_payload: {
        order_id: parsed.data.orderId,
        amount: parsed.data.amount,
        refund_method: parsed.data.refundMethod,
        reason: parsed.data.reason,
        idempotency_key: parsed.data.idempotencyKey,
      },
    });
    if (error) {
      return { ok: false, error: { code: "CONFLICT", message: error.message } };
    }
    const res = data as { refund_number: string };
    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/orders");
    revalidatePath("/orders/returns");
    return { ok: true, data: { refundNumber: res.refund_number } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
