import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PosShiftRow } from "./types";

export async function getOpenShift(businessId: string): Promise<PosShiftRow | null> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("pos_shifts")
    .select("*")
    .eq("business_id", businessId)
    .eq("status", "open")
    .order("opened_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) return null;
  return {
    id: data.id,
    shiftNumber: data.shift_number,
    status: data.status as "open" | "closed",
    openingCash: String(data.opening_cash),
    expectedCash: String(data.expected_cash),
    countedCash: data.counted_cash !== null ? String(data.counted_cash) : null,
    cashVariance: data.cash_variance !== null ? String(data.cash_variance) : null,
    notes: data.notes,
    openedAt: data.opened_at,
    closedAt: data.closed_at,
  };
}

export async function listPosShifts(businessId: string): Promise<PosShiftRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("pos_shifts")
    .select("*")
    .eq("business_id", businessId)
    .order("opened_at", { ascending: false })
    .limit(50);

  return (data ?? []).map((d) => ({
    id: d.id,
    shiftNumber: d.shift_number,
    status: d.status as "open" | "closed",
    openingCash: String(d.opening_cash),
    expectedCash: String(d.expected_cash),
    countedCash: d.counted_cash !== null ? String(d.counted_cash) : null,
    cashVariance: d.cash_variance !== null ? String(d.cash_variance) : null,
    notes: d.notes,
    openedAt: d.opened_at,
    closedAt: d.closed_at,
  }));
}

export async function listPosTransactions(businessId: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, customer_name_snapshot, total_amount, paid_amount, payment_status, order_status, order_date, invoices(invoice_number), payment_allocations(allocated_amount, payments(payment_method))")
    .eq("business_id", businessId)
    .eq("channel", "pos")
    .order("order_date", { ascending: false })
    .limit(100);

  return (data ?? []).map((o) => {
    const invs = (o.invoices as { invoice_number: string }[] | null) ?? [];
    const allocs =
      (o.payment_allocations as { allocated_amount: number; payments: { payment_method: string } | null }[] | null) ??
      [];
    return {
      id: o.id,
      orderNumber: o.order_number,
      invoiceNumber: invs[0]?.invoice_number ?? null,
      customerName: o.customer_name_snapshot,
      totalAmount: String(o.total_amount),
      paymentStatus: o.payment_status,
      orderStatus: o.order_status,
      orderDate: o.order_date,
      legs: allocs.map((a) => ({
        method: a.payments?.payment_method ?? "other",
        amount: String(a.allocated_amount),
      })),
    };
  });
}
