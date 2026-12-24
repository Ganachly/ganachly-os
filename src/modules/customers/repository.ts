import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { addMoney } from "@/lib/decimal";
import type {
  CustomerAddressRow,
  CustomerFeedbackRow,
  CustomerNoteRow,
  CustomerRow,
  LoyaltyTransactionRow,
} from "./types";

export async function listCustomers(
  businessId: string,
  search?: string
): Promise<CustomerRow[]> {
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("customers")
    .select(
      "id, customer_code, full_name, phone, email, birthday, anniversary, source, preferences, dietary_notes, marketing_consent, gstin, state_code, loyalty_points, is_active, created_at"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(200);

  if (search && search.trim()) {
    const q = search.trim();
    query = query.or(
      `full_name.ilike.%${q}%,phone.ilike.%${q}%,customer_code.ilike.%${q}%,email.ilike.%${q}%`
    );
  }

  const [custRes, ordersRes] = await Promise.all([
    query,
    supabase
      .from("orders")
      .select("customer_id, total_amount, order_date, order_status")
      .eq("business_id", businessId)
      .not("customer_id", "is", null)
      .neq("order_status", "cancelled"),
  ]);

  const statsMap = new Map<
    string,
    { count: number; total: string; lastDate: string | null }
  >();
  for (const o of ordersRes.data ?? []) {
    if (!o.customer_id) continue;
    const prev = statsMap.get(o.customer_id) ?? {
      count: 0,
      total: "0.00",
      lastDate: null,
    };
    statsMap.set(o.customer_id, {
      count: prev.count + 1,
      total: addMoney(prev.total, String(o.total_amount)).toFixed(2),
      lastDate:
        !prev.lastDate || o.order_date > prev.lastDate
          ? o.order_date
          : prev.lastDate,
    });
  }

  return (custRes.data ?? []).map((c) => {
    const st = statsMap.get(c.id);
    return {
      id: c.id,
      customerCode: c.customer_code,
      fullName: c.full_name,
      phone: c.phone,
      email: c.email,
      birthday: c.birthday,
      anniversary: c.anniversary,
      source: c.source,
      preferences: c.preferences,
      dietaryNotes: c.dietary_notes,
      marketingConsent: c.marketing_consent,
      gstin: c.gstin,
      stateCode: c.state_code,
      loyaltyPoints: String(c.loyalty_points),
      isActive: c.is_active,
      orderCount: st?.count ?? 0,
      totalSpent: st?.total ?? "0.00",
      lastOrderDate: st?.lastDate ?? null,
      createdAt: c.created_at,
    };
  });
}

export async function getCustomerDetail(
  businessId: string,
  customerId: string
): Promise<{
  customer: CustomerRow;
  addresses: CustomerAddressRow[];
  notes: CustomerNoteRow[];
  loyalty: LoyaltyTransactionRow[];
  orders: { id: string; orderNumber: string; totalAmount: string; paymentStatus: string; orderStatus: string; orderDate: string }[];
} | null> {
  const supabase = await createServerSupabaseClient();
  const [custRes, addrRes, notesRes, loyRes, ordRes] = await Promise.all([
    supabase
      .from("customers")
      .select("*")
      .eq("business_id", businessId)
      .eq("id", customerId)
      .maybeSingle(),
    supabase
      .from("customer_addresses")
      .select("*")
      .eq("business_id", businessId)
      .eq("customer_id", customerId)
      .order("is_default", { ascending: false }),
    supabase
      .from("customer_notes")
      .select("id, note, created_at")
      .eq("business_id", businessId)
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false }),
    supabase
      .from("loyalty_transactions")
      .select("id, customer_id, tx_type, points, balance_after, reason, created_at")
      .eq("business_id", businessId)
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("orders")
      .select("id, order_number, total_amount, payment_status, order_status, order_date")
      .eq("business_id", businessId)
      .eq("customer_id", customerId)
      .order("order_date", { ascending: false })
      .limit(50),
  ]);

  const c = custRes.data;
  if (!c) return null;

  const orders = (ordRes.data ?? []).map((o) => ({
    id: o.id,
    orderNumber: o.order_number,
    totalAmount: String(o.total_amount),
    paymentStatus: o.payment_status,
    orderStatus: o.order_status,
    orderDate: o.order_date,
  }));

  const nonCancelled = orders.filter((o) => o.orderStatus !== "cancelled");
  const totalSpent = nonCancelled.reduce(
    (acc, o) => addMoney(acc, o.totalAmount).toFixed(2),
    "0.00"
  );

  return {
    customer: {
      id: c.id,
      customerCode: c.customer_code,
      fullName: c.full_name,
      phone: c.phone,
      email: c.email,
      birthday: c.birthday,
      anniversary: c.anniversary,
      source: c.source,
      preferences: c.preferences,
      dietaryNotes: c.dietary_notes,
      marketingConsent: c.marketing_consent,
      gstin: c.gstin,
      stateCode: c.state_code,
      loyaltyPoints: String(c.loyalty_points),
      isActive: c.is_active,
      orderCount: nonCancelled.length,
      totalSpent,
      lastOrderDate: nonCancelled[0]?.orderDate ?? null,
      createdAt: c.created_at,
    },
    addresses: (addrRes.data ?? []).map((a) => ({
      id: a.id,
      label: a.label,
      addressLine1: a.address_line1,
      addressLine2: a.address_line2,
      city: a.city,
      state: a.state,
      stateCode: a.state_code,
      pincode: a.pincode,
      isDefault: a.is_default,
    })),
    notes: (notesRes.data ?? []).map((n) => ({
      id: n.id,
      note: n.note,
      createdAt: n.created_at,
    })),
    loyalty: (loyRes.data ?? []).map((l) => ({
      id: l.id,
      customerId: l.customer_id,
      customerName: c.full_name,
      txType: l.tx_type,
      points: String(l.points),
      balanceAfter: String(l.balance_after),
      reason: l.reason,
      createdAt: l.created_at,
    })),
    orders,
  };
}

export async function listLoyaltyTransactions(
  businessId: string
): Promise<LoyaltyTransactionRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("loyalty_transactions")
    .select("id, customer_id, tx_type, points, balance_after, reason, created_at, customers(full_name)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((l) => ({
    id: l.id,
    customerId: l.customer_id,
    customerName: (l.customers as { full_name: string } | null)?.full_name ?? "Customer",
    txType: l.tx_type,
    points: String(l.points),
    balanceAfter: String(l.balance_after),
    reason: l.reason,
    createdAt: l.created_at,
  }));
}

export async function listCustomerFeedback(
  businessId: string
): Promise<CustomerFeedbackRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("customer_feedback")
    .select("id, customer_id, order_id, rating, comment, channel, resolved, created_at, customers(full_name)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((f) => ({
    id: f.id,
    customerId: f.customer_id,
    customerName: (f.customers as { full_name: string } | null)?.full_name ?? "Walk-in / Anonymous",
    orderId: f.order_id,
    rating: f.rating,
    comment: f.comment,
    channel: f.channel,
    resolved: f.resolved,
    createdAt: f.created_at,
  }));
}
