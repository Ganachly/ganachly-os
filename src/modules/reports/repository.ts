import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import type {
  CustomersReportData,
  EventsReportData,
  FinanceReportData,
  InventoryReportData,
  ProductionReportData,
  ProductsReportData,
  ReportDateRange,
  SalesReportData,
} from "./types";

export async function getSalesReport(
  businessId: string,
  range: ReportDateRange
): Promise<SalesReportData> {
  const supabase = await createServerSupabaseClient();
  const startIso = `${range.from}T00:00:00+05:30`;
  const endIso = `${range.to}T23:59:59+05:30`;

  const [{ data: orders }, { data: payments }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, order_date, channel, total_amount, order_status")
      .eq("business_id", businessId)
      .not("order_status", "in", "(cancelled,refunded)")
      .gte("order_date", startIso)
      .lte("order_date", endIso)
      .limit(1000),
    supabase
      .from("payments")
      .select("amount, payment_method, received_at")
      .eq("business_id", businessId)
      .gte("received_at", startIso)
      .lte("received_at", endIso)
      .limit(1000),
  ]);

  let billed = toDecimal(0);
  const channelMap = new Map<string, { orders: number; revenue: ReturnType<typeof toDecimal> }>();
  const dailyMap = new Map<string, { orders: number; revenue: ReturnType<typeof toDecimal> }>();

  for (const o of orders ?? []) {
    const amt = toDecimal(o.total_amount);
    billed = billed.plus(amt);

    const ch = channelMap.get(o.channel) ?? { orders: 0, revenue: toDecimal(0) };
    ch.orders += 1;
    ch.revenue = ch.revenue.plus(amt);
    channelMap.set(o.channel, ch);

    const dayKey = (o.order_date ?? "").slice(0, 10) || range.from;
    const dm = dailyMap.get(dayKey) ?? { orders: 0, revenue: toDecimal(0) };
    dm.orders += 1;
    dm.revenue = dm.revenue.plus(amt);
    dailyMap.set(dayKey, dm);
  }

  let collected = toDecimal(0);
  const pmMap = new Map<string, { count: number; amount: ReturnType<typeof toDecimal> }>();
  for (const p of payments ?? []) {
    const amt = toDecimal(p.amount);
    collected = collected.plus(amt);
    const pm = pmMap.get(p.payment_method) ?? { count: 0, amount: toDecimal(0) };
    pm.count += 1;
    pm.amount = pm.amount.plus(amt);
    pmMap.set(p.payment_method, pm);
  }

  const totalOrders = (orders ?? []).length;
  const aov = totalOrders > 0 ? roundMoney(billed.dividedBy(totalOrders)) : roundMoney(0);

  return {
    range,
    basis: "Accrual (Orders) & Cash (Payments)",
    totalOrders,
    billedRevenue: roundMoney(billed).toFixed(2),
    collectedAmount: roundMoney(collected).toFixed(2),
    averageOrderValue: aov.toFixed(2),
    byChannel: Array.from(channelMap.entries()).map(([name, v]) => ({
      name,
      orders: v.orders,
      revenue: roundMoney(v.revenue).toFixed(2),
    })),
    byPaymentMethod: Array.from(pmMap.entries()).map(([name, v]) => ({
      name,
      count: v.count,
      amount: roundMoney(v.amount).toFixed(2),
    })),
    daily: Array.from(dailyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({
        date,
        orders: v.orders,
        revenue: roundMoney(v.revenue).toFixed(2),
      })),
  };
}

export async function getProductsReport(
  businessId: string,
  range: ReportDateRange
): Promise<ProductsReportData> {
  const supabase = await createServerSupabaseClient();
  const startIso = `${range.from}T00:00:00+05:30`;
  const endIso = `${range.to}T23:59:59+05:30`;

  const [{ data: products }, { data: items }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, sku, cost_price")
      .eq("business_id", businessId)
      .limit(500),
    supabase
      .from("order_items")
      .select("product_id, quantity, line_total, orders!inner(order_date, order_status)")
      .eq("business_id", businessId)
      .gte("orders.order_date", startIso)
      .lte("orders.order_date", endIso)
      .limit(2000),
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

  let totQty = toDecimal(0);
  let totRev = toDecimal(0);
  const rows = (products ?? []).map((p) => {
    const a = agg.get(p.id) ?? { qty: toDecimal(0), rev: toDecimal(0) };
    const unitCost = toDecimal(p.cost_price ?? 0);
    const cogs = roundMoney(a.qty.times(unitCost));
    const rev = roundMoney(a.rev);
    const gp = roundMoney(rev.minus(cogs));
    const margin = rev.greaterThan(0)
      ? roundMoney(gp.dividedBy(rev).times(100)).toFixed(2)
      : "0.00";
    totQty = totQty.plus(a.qty);
    totRev = totRev.plus(rev);
    return {
      productId: p.id,
      name: p.name,
      sku: p.sku,
      qtySold: roundQty(a.qty).toFixed(2),
      revenue: rev.toFixed(2),
      unitCost: roundMoney(unitCost).toFixed(2),
      grossProfit: gp.toFixed(2),
      marginPercent: margin,
    };
  });

  rows.sort((a, b) => Number(b.revenue) - Number(a.revenue));

  return {
    range,
    basis: "Accrual (Order Items vs Active Recipe Cost)",
    totalUnitsSold: roundQty(totQty).toFixed(2),
    totalRevenue: roundMoney(totRev).toFixed(2),
    products: rows,
  };
}

export async function getInventoryReport(
  businessId: string,
  range: ReportDateRange
): Promise<InventoryReportData> {
  const supabase = await createServerSupabaseClient();
  const plus14 = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
  );

  const [{ data: items }, { data: batches }, { data: wastage }] = await Promise.all([
    supabase
      .from("inventory_items")
      .select("id, sku, name, current_qty, reorder_level, avg_unit_cost, inventory_units(code)")
      .eq("business_id", businessId)
      .eq("is_active", true)
      .order("name", { ascending: true })
      .limit(500),
    supabase
      .from("inventory_batches")
      .select("batch_number, expiry_date, remaining_qty, inventory_items(name)")
      .eq("business_id", businessId)
      .eq("status", "active")
      .gt("remaining_qty", 0)
      .lte("expiry_date", plus14)
      .order("expiry_date", { ascending: true })
      .limit(50),
    supabase
      .from("wastage_records")
      .select("estimated_loss, created_at")
      .eq("business_id", businessId)
      .gte("created_at", `${range.from}T00:00:00+05:30`)
      .lte("created_at", `${range.to}T23:59:59+05:30`)
      .limit(500),
  ]);

  let totalVal = toDecimal(0);
  let lowCount = 0;
  const rows = (items ?? []).map((it) => {
    const qty = toDecimal(it.current_qty);
    const reorder = toDecimal(it.reorder_level);
    const cost = toDecimal(it.avg_unit_cost);
    const val = roundMoney(qty.times(cost));
    const isLow = reorder.greaterThan(0) && qty.lessThanOrEqualTo(reorder);
    if (isLow) lowCount += 1;
    totalVal = totalVal.plus(val);
    return {
      id: it.id,
      sku: it.sku,
      name: it.name,
      unitCode: (it.inventory_units as { code: string } | null)?.code ?? "",
      currentQty: roundQty(qty).toFixed(2),
      reorderLevel: roundQty(reorder).toFixed(2),
      avgUnitCost: roundMoney(cost).toFixed(2),
      stockValue: val.toFixed(2),
      isLowStock: isLow,
    };
  });

  const wastageCost = (wastage ?? []).reduce(
    (acc, w) => acc.plus(toDecimal(w.estimated_loss ?? 0)),
    toDecimal(0)
  );

  return {
    range,
    basis: "Stock Ledger (FEFO/Weighted Cost)",
    totalItems: rows.length,
    lowStockCount: lowCount,
    expiringSoonCount: (batches ?? []).length,
    totalValuation: roundMoney(totalVal).toFixed(2),
    totalWastageCost: roundMoney(wastageCost).toFixed(2),
    items: rows,
    expiringBatches: (batches ?? []).map((b) => ({
      batchNumber: b.batch_number,
      itemName: (b.inventory_items as { name: string } | null)?.name ?? "Item",
      expiryDate: b.expiry_date ?? "—",
      remainingQty: roundQty(b.remaining_qty).toFixed(2),
    })),
  };
}

export async function getProductionReport(
  businessId: string,
  range: ReportDateRange
): Promise<ProductionReportData> {
  const supabase = await createServerSupabaseClient();
  const [{ data: batches }, { data: wastage }] = await Promise.all([
    supabase
      .from("production_batches")
      .select("batch_number, status, planned_output_qty, actual_output_qty, rejected_qty, scheduled_date, recipes(name)")
      .eq("business_id", businessId)
      .gte("scheduled_date", range.from)
      .lte("scheduled_date", range.to)
      .order("scheduled_date", { ascending: false })
      .limit(200),
    supabase
      .from("wastage_records")
      .select("estimated_loss")
      .eq("business_id", businessId)
      .gte("created_at", `${range.from}T00:00:00+05:30`)
      .lte("created_at", `${range.to}T23:59:59+05:30`)
      .limit(500),
  ]);

  let planned = toDecimal(0);
  let actual = toDecimal(0);
  let rejected = toDecimal(0);
  let completed = 0;

  const rows = (batches ?? []).map((b) => {
    planned = planned.plus(b.planned_output_qty);
    actual = actual.plus(b.actual_output_qty);
    rejected = rejected.plus(b.rejected_qty);
    if (b.status === "completed") completed += 1;
    return {
      batchNumber: b.batch_number,
      recipeName: (b.recipes as { name: string } | null)?.name ?? "Recipe",
      status: b.status,
      plannedYield: roundQty(b.planned_output_qty).toFixed(2),
      actualYield: roundQty(b.actual_output_qty).toFixed(2),
      rejectedQty: roundQty(b.rejected_qty).toFixed(2),
      batchDate: b.scheduled_date,
    };
  });

  const efficiency = planned.greaterThan(0)
    ? roundMoney(actual.dividedBy(planned).times(100)).toFixed(2)
    : "0.00";
  const wasteCost = (wastage ?? []).reduce(
    (acc, w) => acc.plus(toDecimal(w.estimated_loss ?? 0)),
    toDecimal(0)
  );

  return {
    range,
    basis: "Production Batch Ledger",
    totalBatches: rows.length,
    completedBatches: completed,
    totalPlannedYield: roundQty(planned).toFixed(2),
    totalActualYield: roundQty(actual).toFixed(2),
    yieldEfficiencyPercent: efficiency,
    totalRejectedQty: roundQty(rejected).toFixed(2),
    totalWastageCost: roundMoney(wasteCost).toFixed(2),
    batches: rows,
  };
}

export async function getFinanceReport(
  businessId: string,
  range: ReportDateRange
): Promise<FinanceReportData> {
  const supabase = await createServerSupabaseClient();
  const [{ data: expenses }, { data: receivables }, { data: payables }] = await Promise.all([
    supabase
      .from("expenses")
      .select("expense_number, expense_date, vendor_name, total_amount, expense_categories(name)")
      .eq("business_id", businessId)
      .gte("expense_date", range.from)
      .lte("expense_date", range.to)
      .order("expense_date", { ascending: false })
      .limit(500),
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
  ]);

  let totExp = toDecimal(0);
  const catMap = new Map<string, ReturnType<typeof toDecimal>>();
  const recent = (expenses ?? []).map((e) => {
    const amt = toDecimal(e.total_amount);
    const cat = (e.expense_categories as { name: string } | null)?.name ?? "Uncategorized";
    totExp = totExp.plus(amt);
    catMap.set(cat, (catMap.get(cat) ?? toDecimal(0)).plus(amt));
    return {
      expenseNumber: e.expense_number,
      expenseDate: e.expense_date,
      vendorName: e.vendor_name || "—",
      category: cat,
      totalAmount: roundMoney(amt).toFixed(2),
    };
  });

  const recTotal = (receivables ?? []).reduce(
    (a, r) => a.plus(toDecimal(r.balance_due ?? 0)),
    toDecimal(0)
  );
  const payTotal = (payables ?? []).reduce(
    (a, p) => a.plus(toDecimal(p.balance_due ?? 0)),
    toDecimal(0)
  );

  return {
    range,
    basis: "Accrual (Posted Double-Entry Journals & Expenses)",
    totalExpenses: roundMoney(totExp).toFixed(2),
    receivables: roundMoney(recTotal).toFixed(2),
    payables: roundMoney(payTotal).toFixed(2),
    expenseByCategory: Array.from(catMap.entries())
      .map(([category, amount]) => ({
        category,
        amount: roundMoney(amount).toFixed(2),
      }))
      .sort((a, b) => Number(b.amount) - Number(a.amount)),
    recentExpenses: recent.slice(0, 50),
  };
}

export async function getCustomersReport(
  businessId: string,
  range: ReportDateRange
): Promise<CustomersReportData> {
  const supabase = await createServerSupabaseClient();
  const [{ data: customers }, { data: orders }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, customer_code, full_name, phone")
      .eq("business_id", businessId)
      .limit(500),
    supabase
      .from("orders")
      .select("customer_id, total_amount, order_date, order_status")
      .eq("business_id", businessId)
      .not("order_status", "in", "(cancelled,refunded)")
      .limit(2000),
  ]);

  const ltvMap = new Map<string, { count: number; total: ReturnType<typeof toDecimal>; inRange: boolean }>();
  const startIso = `${range.from}T00:00:00+05:30`;
  const endIso = `${range.to}T23:59:59+05:30`;

  for (const o of orders ?? []) {
    if (!o.customer_id) continue;
    const prev = ltvMap.get(o.customer_id) ?? {
      count: 0,
      total: toDecimal(0),
      inRange: false,
    };
    prev.count += 1;
    prev.total = prev.total.plus(o.total_amount);
    if ((o.order_date ?? "") >= startIso && (o.order_date ?? "") <= endIso) {
      prev.inRange = true;
    }
    ltvMap.set(o.customer_id, prev);
  }

  let repeatCount = 0;
  let activeInRange = 0;
  const rows = (customers ?? []).map((c) => {
    const agg = ltvMap.get(c.id) ?? { count: 0, total: toDecimal(0), inRange: false };
    if (agg.count >= 2) repeatCount += 1;
    if (agg.inRange) activeInRange += 1;
    const aov = agg.count > 0 ? roundMoney(agg.total.dividedBy(agg.count)) : roundMoney(0);
    return {
      id: c.id,
      code: c.customer_code,
      name: c.full_name,
      phone: c.phone ?? "—",
      ordersCount: agg.count,
      lifetimeValue: roundMoney(agg.total).toFixed(2),
      averageOrderValue: aov.toFixed(2),
    };
  });

  rows.sort((a, b) => Number(b.lifetimeValue) - Number(a.lifetimeValue));
  const repeatRate =
    rows.length > 0
      ? roundMoney(toDecimal(repeatCount).dividedBy(rows.length).times(100)).toFixed(2)
      : "0.00";

  return {
    range,
    basis: "Customer Order Ledger (LTV)",
    totalCustomers: rows.length,
    activeCustomersInRange: activeInRange,
    repeatCustomerRatePercent: repeatRate,
    customers: rows,
  };
}

export async function getEventsReport(
  businessId: string,
  range: ReportDateRange
): Promise<EventsReportData> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("event_settlements")
    .select(
      "event_id, total_revenue, total_cogs, wastage_percent, total_expenses, net_profit, payment_variance, settled_at, events!event_settlements_event_id_fkey(event_code, name)"
    )
    .eq("business_id", businessId)
    .gte("settled_at", `${range.from}T00:00:00+05:30`)
    .lte("settled_at", `${range.to}T23:59:59+05:30`)
    .order("settled_at", { ascending: false })
    .limit(100);

  let rev = toDecimal(0);
  let cogs = toDecimal(0);
  let exp = toDecimal(0);
  let net = toDecimal(0);

  const rows = (data ?? []).map((s) => {
    const evt = s.events as { event_code: string; name: string } | null;
    rev = rev.plus(s.total_revenue);
    cogs = cogs.plus(s.total_cogs);
    exp = exp.plus(s.total_expenses);
    net = net.plus(s.net_profit);
    return {
      eventId: s.event_id,
      eventCode: evt?.event_code ?? "—",
      eventName: evt?.name ?? "Event",
      revenue: roundMoney(s.total_revenue).toFixed(2),
      cogs: roundMoney(s.total_cogs).toFixed(2),
      wastagePercent: String(s.wastage_percent),
      expenses: roundMoney(s.total_expenses).toFixed(2),
      netProfit: roundMoney(s.net_profit).toFixed(2),
      variance: roundMoney(s.payment_variance).toFixed(2),
    };
  });

  return {
    range,
    basis: "Settled Event P&L Ledger",
    settledCount: rows.length,
    totalRevenue: roundMoney(rev).toFixed(2),
    totalCogs: roundMoney(cogs).toFixed(2),
    totalExpenses: roundMoney(exp).toFixed(2),
    totalNetProfit: roundMoney(net).toFixed(2),
    events: rows,
  };
}
