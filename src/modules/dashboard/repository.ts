import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import { resolveDashboardDateRange } from "./date-filters";
import type {
  DashboardDateRange,
  DashboardPreferencesData,
  DashboardRangePreset,
  FinanceKpiData,
  InventoryAlertsData,
  OrdersProductionKpiData,
  ProductPerformanceData,
  RecentActivityItem,
  SalesKpiData,
  WidgetResult,
} from "./types";

async function safeLoad<T>(fn: () => Promise<T>): Promise<WidgetResult<T>> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to load widget data.",
    };
  }
}

export async function getDashboardPreferences(
  businessId: string,
  userId: string
): Promise<DashboardPreferencesData> {
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("dashboard_preferences")
      .select("hidden_widgets, default_range")
      .eq("business_id", businessId)
      .eq("user_id", userId)
      .maybeSingle();

    return {
      hiddenWidgets: data?.hidden_widgets ?? [],
      defaultRange: (data?.default_range as DashboardRangePreset) ?? "this_month",
    };
  } catch {
    return { hiddenWidgets: [], defaultRange: "this_month" };
  }
}

export async function loadSalesKpis(
  businessId: string,
  range: DashboardDateRange
): Promise<WidgetResult<SalesKpiData>> {
  return safeLoad(async () => {
    const supabase = await createServerSupabaseClient();
    const todayRange = resolveDashboardDateRange({ preset: "today" });
    const monthRange = resolveDashboardDateRange({ preset: "this_month" });
    const fyRange = resolveDashboardDateRange({ preset: "fy" });

    const [{ data: periodOrders }, { data: fyOrders }, { data: payments }] =
      await Promise.all([
        supabase
          .from("orders")
          .select("order_date, channel, total_amount")
          .eq("business_id", businessId)
          .not("order_status", "in", "(cancelled,refunded)")
          .gte("order_date", `${range.from}T00:00:00+05:30`)
          .lte("order_date", `${range.to}T23:59:59+05:30`)
          .limit(1000),
        supabase
          .from("orders")
          .select("order_date, total_amount")
          .eq("business_id", businessId)
          .not("order_status", "in", "(cancelled,refunded)")
          .gte("order_date", `${fyRange.from}T00:00:00+05:30`)
          .lte("order_date", `${fyRange.to}T23:59:59+05:30`)
          .limit(2000),
        supabase
          .from("payments")
          .select("payment_method, amount")
          .eq("business_id", businessId)
          .gte("received_at", `${range.from}T00:00:00+05:30`)
          .lte("received_at", `${range.to}T23:59:59+05:30`)
          .limit(1000),
      ]);

    let periodTotal = toDecimal(0);
    const channelMap = new Map<string, ReturnType<typeof toDecimal>>();
    for (const o of periodOrders ?? []) {
      const amt = toDecimal(o.total_amount);
      periodTotal = periodTotal.plus(amt);
      channelMap.set(
        o.channel,
        (channelMap.get(o.channel) ?? toDecimal(0)).plus(amt)
      );
    }

    let todaySales = toDecimal(0);
    let todayOrders = 0;
    let monthSales = toDecimal(0);
    let fySales = toDecimal(0);
    for (const o of fyOrders ?? []) {
      const amt = toDecimal(o.total_amount);
      const ymd = (o.order_date ?? "").slice(0, 10);
      fySales = fySales.plus(amt);
      if (ymd >= monthRange.from && ymd <= monthRange.to) {
        monthSales = monthSales.plus(amt);
      }
      if (ymd === todayRange.from) {
        todaySales = todaySales.plus(amt);
        todayOrders += 1;
      }
    }

    const pmMap = new Map<string, ReturnType<typeof toDecimal>>();
    for (const p of payments ?? []) {
      pmMap.set(
        p.payment_method,
        (pmMap.get(p.payment_method) ?? toDecimal(0)).plus(toDecimal(p.amount))
      );
    }

    const count = (periodOrders ?? []).length;
    return {
      todaySales: roundMoney(todaySales).toFixed(2),
      todayOrders,
      periodSales: roundMoney(periodTotal).toFixed(2),
      periodOrders: count,
      monthSales: roundMoney(monthSales).toFixed(2),
      fySales: roundMoney(fySales).toFixed(2),
      averageOrderValue:
        count > 0 ? roundMoney(periodTotal.dividedBy(count)).toFixed(2) : "0.00",
      byChannel: Array.from(channelMap.entries()).map(([name, v]) => ({
        name,
        revenue: Number(roundMoney(v).toFixed(2)),
      })),
      byPaymentMethod: Array.from(pmMap.entries()).map(([name, v]) => ({
        name,
        amount: Number(roundMoney(v).toFixed(2)),
      })),
    };
  });
}

export async function loadFinanceKpis(
  businessId: string,
  range: DashboardDateRange
): Promise<WidgetResult<FinanceKpiData>> {
  return safeLoad(async () => {
    const supabase = await createServerSupabaseClient();
    const [{ data: orders }, { data: expenses }, { data: receivables }, { data: payables }, { data: payments }] =
      await Promise.all([
        supabase
          .from("orders")
          .select("total_amount")
          .eq("business_id", businessId)
          .not("order_status", "in", "(cancelled,refunded)")
          .gte("order_date", `${range.from}T00:00:00+05:30`)
          .lte("order_date", `${range.to}T23:59:59+05:30`),
        supabase
          .from("expenses")
          .select("total_amount")
          .eq("business_id", businessId)
          .gte("expense_date", range.from)
          .lte("expense_date", range.to),
        supabase
          .from("orders")
          .select("balance_due")
          .eq("business_id", businessId)
          .not("order_status", "in", "(cancelled,refunded)")
          .gt("balance_due", 0),
        supabase
          .from("supplier_invoices")
          .select("balance_due")
          .eq("business_id", businessId)
          .gt("balance_due", 0),
        supabase
          .from("payments")
          .select("payment_method, amount")
          .eq("business_id", businessId)
          .gte("received_at", `${range.from}T00:00:00+05:30`)
          .lte("received_at", `${range.to}T23:59:59+05:30`),
      ]);

    const rev = (orders ?? []).reduce((a, o) => a.plus(o.total_amount), toDecimal(0));
    const exp = (expenses ?? []).reduce((a, e) => a.plus(e.total_amount), toDecimal(0));
    const rec = (receivables ?? []).reduce((a, r) => a.plus(r.balance_due ?? 0), toDecimal(0));
    const pay = (payables ?? []).reduce((a, p) => a.plus(p.balance_due ?? 0), toDecimal(0));

    let cash = toDecimal(0);
    let upi = toDecimal(0);
    let bank = toDecimal(0);
    for (const p of payments ?? []) {
      if (p.payment_method === "cash") cash = cash.plus(p.amount);
      else if (p.payment_method === "upi") upi = upi.plus(p.amount);
      else bank = bank.plus(p.amount);
    }

    const netProfit = roundMoney(rev.minus(exp));
    return {
      totalExpenses: roundMoney(exp).toFixed(2),
      estimatedCogs: "0.00",
      grossProfit: roundMoney(rev).toFixed(2),
      netProfit: netProfit.toFixed(2),
      receivables: roundMoney(rec).toFixed(2),
      payables: roundMoney(pay).toFixed(2),
      cashCollected: roundMoney(cash).toFixed(2),
      upiCollected: roundMoney(upi).toFixed(2),
      bankCollected: roundMoney(bank).toFixed(2),
    };
  });
}

export async function loadOrdersProductionKpis(
  businessId: string
): Promise<WidgetResult<OrdersProductionKpiData>> {
  return safeLoad(async () => {
    const supabase = await createServerSupabaseClient();
    const today = resolveDashboardDateRange({ preset: "today" }).from;
    const [{ data: orders }, { data: batches }] = await Promise.all([
      supabase
        .from("orders")
        .select("order_status")
        .eq("business_id", businessId)
        .limit(1000),
      supabase
        .from("production_batches")
        .select("scheduled_date, status")
        .eq("business_id", businessId)
        .limit(500),
    ]);

    let pending = 0;
    let inProd = 0;
    let completed = 0;
    for (const o of orders ?? []) {
      if (o.order_status === "completed") completed += 1;
      else if (o.order_status === "in_production") inProd += 1;
      else if (!["cancelled", "refunded"].includes(o.order_status)) pending += 1;
    }

    let todayBatches = 0;
    let openBatches = 0;
    for (const b of batches ?? []) {
      if (b.scheduled_date === today) todayBatches += 1;
      if (["planned", "approved", "in_progress", "quality_check"].includes(b.status)) {
        openBatches += 1;
      }
    }

    return {
      pendingOrders: pending,
      inProductionOrders: inProd,
      completedOrders: completed,
      todayProductionBatches: todayBatches,
      openProductionBatches: openBatches,
    };
  });
}

export async function loadInventoryAlerts(
  businessId: string
): Promise<WidgetResult<InventoryAlertsData>> {
  return safeLoad(async () => {
    const supabase = await createServerSupabaseClient();
    const plus7 = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    );
    const [{ data: items }, { data: batches }] = await Promise.all([
      supabase
        .from("inventory_items")
        .select("id, name, current_qty, reorder_level")
        .eq("business_id", businessId)
        .eq("is_active", true)
        .limit(200),
      supabase
        .from("inventory_batches")
        .select("batch_number, expiry_date, remaining_qty, inventory_items(name)")
        .eq("business_id", businessId)
        .eq("status", "active")
        .gt("remaining_qty", 0)
        .lte("expiry_date", plus7)
        .order("expiry_date", { ascending: true })
        .limit(20),
    ]);

    const low = (items ?? []).filter(
      (i) =>
        toDecimal(i.reorder_level).greaterThan(0) &&
        toDecimal(i.current_qty).lessThanOrEqualTo(toDecimal(i.reorder_level))
    );

    return {
      lowStockCount: low.length,
      lowStockItems: low.slice(0, 6).map((i) => ({
        id: i.id,
        name: i.name,
        currentQty: roundQty(i.current_qty).toFixed(2),
        reorderLevel: roundQty(i.reorder_level).toFixed(2),
      })),
      expiringCount: (batches ?? []).length,
      expiringBatches: (batches ?? []).slice(0, 6).map((b) => ({
        batchNumber: b.batch_number,
        itemName: (b.inventory_items as { name: string } | null)?.name ?? "Item",
        expiryDate: b.expiry_date ?? "—",
      })),
    };
  });
}

export async function loadProductPerformance(
  businessId: string,
  range: DashboardDateRange
): Promise<WidgetResult<ProductPerformanceData>> {
  return safeLoad(async () => {
    const supabase = await createServerSupabaseClient();
    const [{ data: products }, { data: items }] = await Promise.all([
      supabase
        .from("products")
        .select("id, name, sku")
        .eq("business_id", businessId)
        .eq("status", "active")
        .limit(300),
      supabase
        .from("order_items")
        .select("product_id, quantity, line_total, orders!inner(order_date, order_status)")
        .eq("business_id", businessId)
        .gte("orders.order_date", `${range.from}T00:00:00+05:30`)
        .lte("orders.order_date", `${range.to}T23:59:59+05:30`)
        .limit(1000),
    ]);

    const agg = new Map<string, { qty: ReturnType<typeof toDecimal>; rev: ReturnType<typeof toDecimal> }>();
    for (const row of items ?? []) {
      const ord = row.orders as { order_status?: string } | null;
      if (ord?.order_status === "cancelled" || ord?.order_status === "refunded") continue;
      if (!row.product_id) continue;
      const prev = agg.get(row.product_id) ?? { qty: toDecimal(0), rev: toDecimal(0) };
      prev.qty = prev.qty.plus(row.quantity);
      prev.rev = prev.rev.plus(row.line_total);
      agg.set(row.product_id, prev);
    }

    const combined = (products ?? []).map((p) => {
      const a = agg.get(p.id) ?? { qty: toDecimal(0), rev: toDecimal(0) };
      return {
        name: p.name,
        sku: p.sku,
        qtyNum: Number(a.qty.toFixed(2)),
        revNum: Number(roundMoney(a.rev).toFixed(2)),
        qtySold: roundQty(a.qty).toFixed(2),
        revenue: roundMoney(a.rev).toFixed(2),
      };
    });

    const topProducts = [...combined]
      .sort((a, b) => b.revNum - a.revNum)
      .filter((p) => p.revNum > 0)
      .slice(0, 5)
      .map((p) => ({ name: p.name, qtySold: p.qtySold, revenue: p.revenue }));

    const slowProducts = [...combined]
      .sort((a, b) => a.qtyNum - b.qtyNum)
      .slice(0, 5)
      .map((p) => ({ name: p.name, sku: p.sku, qtySold: p.qtySold }));

    return { topProducts, slowProducts };
  });
}

export async function loadRecentActivity(
  businessId: string
): Promise<WidgetResult<RecentActivityItem[]>> {
  return safeLoad(async () => {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("audit_logs")
      .select("id, module, action, actor_email, created_at")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .limit(8);

    return (data ?? []).map((a) => ({
      id: a.id,
      module: a.module,
      action: a.action,
      actorEmail: a.actor_email ?? "system",
      createdAt: a.created_at,
    }));
  });
}
