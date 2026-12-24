import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { addMoney } from "@/lib/decimal";
import type { OrderDetailData, OrderSummaryRow } from "./types";

export async function listOrders(
  businessId: string,
  filters?: { channel?: string; status?: string; search?: string; paymentStatus?: string }
): Promise<OrderSummaryRow[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("orders")
    .select(
      "id, order_number, customer_id, customer_name_snapshot, customer_phone_snapshot, channel, order_status, payment_status, fulfillment_type, order_date, scheduled_date, scheduled_time, total_amount, paid_amount, refunded_amount, balance_due"
    )
    .eq("business_id", businessId)
    .order("order_date", { ascending: false })
    .limit(200);

  if (filters?.channel && filters.channel !== "all") {
    query = query.eq("channel", filters.channel);
  }
  if (filters?.status && filters.status !== "all") {
    query = query.eq("order_status", filters.status);
  }
  if (filters?.paymentStatus && filters.paymentStatus !== "all") {
    query = query.eq("payment_status", filters.paymentStatus);
  }
  if (filters?.search && filters.search.trim()) {
    const q = filters.search.trim();
    query = query.or(
      `order_number.ilike.%${q}%,customer_name_snapshot.ilike.%${q}%,customer_phone_snapshot.ilike.%${q}%`
    );
  }

  const { data } = await query;
  return (data ?? []).map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    customerId: o.customer_id,
    customerName: o.customer_name_snapshot,
    customerPhone: o.customer_phone_snapshot,
    channel: o.channel,
    orderStatus: o.order_status,
    paymentStatus: o.payment_status,
    fulfillmentType: o.fulfillment_type,
    orderDate: o.order_date,
    scheduledDate: o.scheduled_date,
    scheduledTime: o.scheduled_time,
    totalAmount: String(o.total_amount),
    paidAmount: String(o.paid_amount),
    refundedAmount: String(o.refunded_amount),
    balanceDue: String(o.balance_due ?? 0),
  }));
}

export async function getOrderDetail(
  businessId: string,
  orderId: string
): Promise<OrderDetailData | null> {
  const supabase = await createServerSupabaseClient();
  const [ordRes, itemsRes, allocRes, refRes, histRes, invRes] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .eq("business_id", businessId)
      .eq("id", orderId)
      .maybeSingle(),
    supabase
      .from("order_items")
      .select("*")
      .eq("business_id", businessId)
      .eq("order_id", orderId)
      .order("created_at", { ascending: true }),
    supabase
      .from("payment_allocations")
      .select("allocated_amount, payments(id, payment_number, payment_method, payment_type, amount, reference_number, received_at)")
      .eq("business_id", businessId)
      .eq("order_id", orderId),
    supabase
      .from("refunds")
      .select("id, refund_number, refund_method, amount, reason, processed_at")
      .eq("business_id", businessId)
      .eq("order_id", orderId)
      .order("processed_at", { ascending: false }),
    supabase
      .from("order_status_history")
      .select("id, from_status, to_status, reason, created_at")
      .eq("business_id", businessId)
      .eq("order_id", orderId)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("id, invoice_number, invoice_type, invoice_date")
      .eq("business_id", businessId)
      .eq("order_id", orderId)
      .eq("status", "issued")
      .maybeSingle(),
  ]);

  const o = ordRes.data;
  if (!o) return null;

  return {
    order: {
      id: o.id,
      orderNumber: o.order_number,
      customerId: o.customer_id,
      customerName: o.customer_name_snapshot,
      customerPhone: o.customer_phone_snapshot,
      channel: o.channel,
      orderStatus: o.order_status,
      paymentStatus: o.payment_status,
      fulfillmentType: o.fulfillment_type,
      orderDate: o.order_date,
      scheduledDate: o.scheduled_date,
      scheduledTime: o.scheduled_time,
      totalAmount: String(o.total_amount),
      paidAmount: String(o.paid_amount),
      refundedAmount: String(o.refunded_amount),
      balanceDue: String(o.balance_due ?? 0),
      placeOfSupplyStateCode: o.place_of_supply_state_code,
      subtotal: String(o.subtotal),
      discountAmount: String(o.discount_amount),
      taxableAmount: String(o.taxable_amount),
      cgstAmount: String(o.cgst_amount),
      sgstAmount: String(o.sgst_amount),
      igstAmount: String(o.igst_amount),
      taxAmount: String(o.tax_amount),
      packagingCharges: String(o.packaging_charges),
      deliveryCharges: String(o.delivery_charges),
      specialInstructions: o.special_instructions,
      internalNotes: o.internal_notes,
    },
    items: (itemsRes.data ?? []).map((it) => ({
      id: it.id,
      productId: it.product_id,
      productName: it.product_name_snapshot,
      sku: it.sku_snapshot,
      hsnSac: it.hsn_sac_snapshot,
      quantity: String(it.quantity),
      unitPrice: String(it.unit_price),
      gstRatePercent: String(it.gst_rate_percent),
      taxableAmount: String(it.taxable_amount),
      cgstAmount: String(it.cgst_amount),
      sgstAmount: String(it.sgst_amount),
      igstAmount: String(it.igst_amount),
      lineTotal: String(it.line_total),
      customizationNotes: it.customization_notes,
    })),
    payments: (allocRes.data ?? [])
      .map((a) => {
        const p = a.payments as {
          id: string;
          payment_number: string;
          payment_method: string;
          payment_type: string;
          amount: number;
          reference_number: string;
          received_at: string;
        } | null;
        if (!p) return null;
        return {
          id: p.id,
          paymentNumber: p.payment_number,
          paymentMethod: p.payment_method,
          paymentType: p.payment_type,
          amount: String(a.allocated_amount),
          referenceNumber: p.reference_number,
          receivedAt: p.received_at,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null),
    refunds: (refRes.data ?? []).map((r) => ({
      id: r.id,
      refundNumber: r.refund_number,
      refundMethod: r.refund_method,
      amount: String(r.amount),
      reason: r.reason,
      processedAt: r.processed_at,
    })),
    history: (histRes.data ?? []).map((h) => ({
      id: h.id,
      fromStatus: h.from_status,
      toStatus: h.to_status,
      reason: h.reason,
      createdAt: h.created_at,
    })),
    invoice: invRes.data
      ? {
          id: invRes.data.id,
          invoiceNumber: invRes.data.invoice_number,
          invoiceType: invRes.data.invoice_type,
          invoiceDate: invRes.data.invoice_date,
        }
      : null,
  };
}

export async function getOrdersAnalytics(businessId: string): Promise<{
  totalOrders: number;
  totalRevenue: string;
  totalCollected: string;
  totalPending: string;
  byChannel: { channel: string; count: number; total: string }[];
  byStatus: { status: string; count: number }[];
}> {
  const orders = await listOrders(businessId);
  const active = orders.filter((o) => o.orderStatus !== "cancelled");

  let rev = "0.00";
  let collected = "0.00";
  let pending = "0.00";
  const channelMap = new Map<string, { count: number; total: string }>();
  const statusMap = new Map<string, number>();

  for (const o of orders) {
    statusMap.set(o.orderStatus, (statusMap.get(o.orderStatus) ?? 0) + 1);
  }
  for (const o of active) {
    rev = addMoney(rev, o.totalAmount).toFixed(2);
    collected = addMoney(collected, o.paidAmount).toFixed(2);
    pending = addMoney(pending, o.balanceDue).toFixed(2);
    const prev = channelMap.get(o.channel) ?? { count: 0, total: "0.00" };
    channelMap.set(o.channel, {
      count: prev.count + 1,
      total: addMoney(prev.total, o.totalAmount).toFixed(2),
    });
  }

  return {
    totalOrders: orders.length,
    totalRevenue: rev,
    totalCollected: collected,
    totalPending: pending,
    byChannel: Array.from(channelMap.entries()).map(([channel, v]) => ({
      channel,
      count: v.count,
      total: v.total,
    })),
    byStatus: Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    })),
  };
}

export async function listRefunds(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("refunds")
    .select("id, refund_number, order_id, refund_method, amount, reason, processed_at, orders(order_number, customer_name_snapshot, channel)")
    .eq("business_id", businessId)
    .order("processed_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((r) => {
    const ord = r.orders as {
      order_number: string;
      customer_name_snapshot: string;
      channel: string;
    } | null;
    return {
      id: r.id,
      refundNumber: r.refund_number,
      orderId: r.order_id,
      orderNumber: ord?.order_number ?? "Order",
      customerName: ord?.customer_name_snapshot ?? "",
      channel: ord?.channel ?? "",
      refundMethod: r.refund_method,
      amount: String(r.amount),
      reason: r.reason,
      processedAt: r.processed_at,
    };
  });
}
