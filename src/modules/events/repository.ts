import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import type {
  EventDetailData,
  EventExpenseRow,
  EventRow,
  EventSaleRow,
  EventSettlementRow,
  EventTransferRow,
} from "./types";

export async function listEvents(businessId: string): Promise<EventRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("events")
    .select(
      "id, event_code, name, venue, stall_number, start_date, end_date, status, budget_amount, notes, event_sales(total_amount), event_expenses(amount), event_settlements(net_profit)"
    )
    .eq("business_id", businessId)
    .order("start_date", { ascending: false })
    .limit(100);

  return (data ?? []).map((e) => {
    const salesArr = Array.isArray(e.event_sales) ? e.event_sales : [];
    const expArr = Array.isArray(e.event_expenses) ? e.event_expenses : [];
    const rev = salesArr.reduce((acc, s) => acc.plus(toDecimal(s.total_amount)), toDecimal(0));
    const exp = expArr.reduce((acc, x) => acc.plus(toDecimal(x.amount)), toDecimal(0));
    const settlement = Array.isArray(e.event_settlements)
      ? e.event_settlements[0]
      : e.event_settlements;

    return {
      id: e.id,
      eventCode: e.event_code,
      name: e.name,
      venue: e.venue,
      stallNumber: e.stall_number,
      startDate: e.start_date,
      endDate: e.end_date,
      status: e.status as EventRow["status"],
      budgetAmount: roundMoney(e.budget_amount).toFixed(2),
      notes: e.notes,
      totalRevenue: roundMoney(rev).toFixed(2),
      totalExpenses: roundMoney(exp).toFixed(2),
      netProfit:
        settlement && typeof settlement === "object" && "net_profit" in settlement
          ? roundMoney(settlement.net_profit).toFixed(2)
          : null,
    };
  });
}

export async function getEventDetail(
  businessId: string,
  eventId: string
): Promise<EventDetailData | null> {
  const supabase = await createServerSupabaseClient();
  const { data: evt } = await supabase
    .from("events")
    .select(
      "id, event_code, name, venue, stall_number, start_date, end_date, status, budget_amount, notes"
    )
    .eq("business_id", businessId)
    .eq("id", eventId)
    .maybeSingle();

  if (!evt) return null;

  const [{ data: expenses }, { data: transfers }, { data: sales }, { data: settlement }] =
    await Promise.all([
      supabase
        .from("event_expenses")
        .select("id, event_id, expense_type, expense_date, vendor_name, amount, payment_method, description")
        .eq("business_id", businessId)
        .eq("event_id", eventId)
        .order("expense_date", { ascending: false }),
      supabase
        .from("event_stock_transfers")
        .select(
          "id, event_id, inventory_item_id, transferred_qty, sold_qty, returned_qty, wasted_qty, closing_qty, unit_cost_snapshot, selling_price_snapshot, inventory_items!event_stock_transfers_inventory_item_id_fkey(name), inventory_units!event_stock_transfers_unit_id_fkey(code)"
        )
        .eq("business_id", businessId)
        .eq("event_id", eventId)
        .order("created_at", { ascending: false }),
      supabase
        .from("event_sales")
        .select("id, event_id, sale_date, item_label, quantity, unit_price, total_amount, payment_method, reference_number")
        .eq("business_id", businessId)
        .eq("event_id", eventId)
        .order("created_at", { ascending: false }),
      supabase
        .from("event_settlements")
        .select(
          "id, event_id, settled_at, total_transferred_qty, total_sold_qty, total_returned_qty, total_wasted_qty, wastage_percent, cash_sales, upi_sales, other_sales, total_revenue, total_cogs, wastage_loss, total_expenses, gross_profit, net_profit, actual_cash_counted, actual_upi_received, payment_variance, notes"
        )
        .eq("business_id", businessId)
        .eq("event_id", eventId)
        .maybeSingle(),
    ]);

  const expRows: EventExpenseRow[] = (expenses ?? []).map((x) => ({
    id: x.id,
    eventId: x.event_id,
    expenseType: x.expense_type,
    expenseDate: x.expense_date,
    vendorName: x.vendor_name,
    amount: roundMoney(x.amount).toFixed(2),
    paymentMethod: x.payment_method,
    description: x.description,
  }));

  const trRows: EventTransferRow[] = (transfers ?? []).map((t) => ({
    id: t.id,
    eventId: t.event_id,
    inventoryItemId: t.inventory_item_id,
    itemName: (t.inventory_items as { name: string } | null)?.name ?? "Item",
    unitCode: (t.inventory_units as { code: string } | null)?.code ?? "",
    transferredQty: roundQty(t.transferred_qty).toFixed(4),
    soldQty: roundQty(t.sold_qty).toFixed(4),
    returnedQty: roundQty(t.returned_qty).toFixed(4),
    wastedQty: roundQty(t.wasted_qty).toFixed(4),
    closingQty: roundQty(t.closing_qty ?? 0).toFixed(4),
    unitCostSnapshot: roundQty(t.unit_cost_snapshot).toFixed(4),
    sellingPriceSnapshot: roundMoney(t.selling_price_snapshot).toFixed(2),
  }));

  const saleRows: EventSaleRow[] = (sales ?? []).map((s) => ({
    id: s.id,
    eventId: s.event_id,
    saleDate: s.sale_date,
    itemLabel: s.item_label,
    quantity: roundQty(s.quantity).toFixed(2),
    unitPrice: roundMoney(s.unit_price).toFixed(2),
    totalAmount: roundMoney(s.total_amount).toFixed(2),
    paymentMethod: s.payment_method as EventSaleRow["paymentMethod"],
    referenceNumber: s.reference_number,
  }));

  const totalRev = saleRows.reduce((a, s) => a.plus(s.totalAmount), toDecimal(0));
  const totalExp = expRows.reduce((a, x) => a.plus(x.amount), toDecimal(0));

  const setRow: EventSettlementRow | null = settlement
    ? {
        id: settlement.id,
        eventId: settlement.event_id,
        settledAt: settlement.settled_at,
        totalTransferredQty: roundQty(settlement.total_transferred_qty).toFixed(2),
        totalSoldQty: roundQty(settlement.total_sold_qty).toFixed(2),
        totalReturnedQty: roundQty(settlement.total_returned_qty).toFixed(2),
        totalWastedQty: roundQty(settlement.total_wasted_qty).toFixed(2),
        wastagePercent: String(settlement.wastage_percent),
        cashSales: roundMoney(settlement.cash_sales).toFixed(2),
        upiSales: roundMoney(settlement.upi_sales).toFixed(2),
        otherSales: roundMoney(settlement.other_sales).toFixed(2),
        totalRevenue: roundMoney(settlement.total_revenue).toFixed(2),
        totalCogs: roundMoney(settlement.total_cogs).toFixed(2),
        wastageLoss: roundMoney(settlement.wastage_loss).toFixed(2),
        totalExpenses: roundMoney(settlement.total_expenses).toFixed(2),
        grossProfit: roundMoney(settlement.gross_profit).toFixed(2),
        netProfit: roundMoney(settlement.net_profit).toFixed(2),
        actualCashCounted: roundMoney(settlement.actual_cash_counted).toFixed(2),
        actualUpiReceived: roundMoney(settlement.actual_upi_received).toFixed(2),
        paymentVariance: roundMoney(settlement.payment_variance).toFixed(2),
        notes: settlement.notes,
      }
    : null;

  return {
    id: evt.id,
    eventCode: evt.event_code,
    name: evt.name,
    venue: evt.venue,
    stallNumber: evt.stall_number,
    startDate: evt.start_date,
    endDate: evt.end_date,
    status: evt.status as EventRow["status"],
    budgetAmount: roundMoney(evt.budget_amount).toFixed(2),
    notes: evt.notes,
    totalRevenue: roundMoney(totalRev).toFixed(2),
    totalExpenses: roundMoney(totalExp).toFixed(2),
    netProfit: setRow?.netProfit ?? null,
    expenses: expRows,
    transfers: trRows,
    sales: saleRows,
    settlement: setRow,
  };
}

export async function listAllEventTransfers(businessId: string): Promise<EventTransferRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("event_stock_transfers")
    .select(
      "id, event_id, inventory_item_id, transferred_qty, sold_qty, returned_qty, wasted_qty, closing_qty, unit_cost_snapshot, selling_price_snapshot, events!event_stock_transfers_event_id_fkey(event_code, name), inventory_items!event_stock_transfers_inventory_item_id_fkey(name), inventory_units!event_stock_transfers_unit_id_fkey(code)"
    )
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(150);

  return (data ?? []).map((t) => {
    const evt = t.events as { event_code: string; name: string } | null;
    return {
      id: t.id,
      eventId: t.event_id,
      eventCode: evt?.event_code ?? "",
      eventName: evt?.name ?? "",
      inventoryItemId: t.inventory_item_id,
      itemName: (t.inventory_items as { name: string } | null)?.name ?? "Item",
      unitCode: (t.inventory_units as { code: string } | null)?.code ?? "",
      transferredQty: roundQty(t.transferred_qty).toFixed(2),
      soldQty: roundQty(t.sold_qty).toFixed(2),
      returnedQty: roundQty(t.returned_qty).toFixed(2),
      wastedQty: roundQty(t.wasted_qty).toFixed(2),
      closingQty: roundQty(t.closing_qty ?? 0).toFixed(2),
      unitCostSnapshot: roundQty(t.unit_cost_snapshot).toFixed(4),
      sellingPriceSnapshot: roundMoney(t.selling_price_snapshot).toFixed(2),
    };
  });
}

export async function listEventSettlements(businessId: string): Promise<EventSettlementRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("event_settlements")
    .select(
      "id, event_id, settled_at, total_transferred_qty, total_sold_qty, total_returned_qty, total_wasted_qty, wastage_percent, cash_sales, upi_sales, other_sales, total_revenue, total_cogs, wastage_loss, total_expenses, gross_profit, net_profit, actual_cash_counted, actual_upi_received, payment_variance, notes, events!event_settlements_event_id_fkey(event_code, name)"
    )
    .eq("business_id", businessId)
    .order("settled_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((s) => {
    const evt = s.events as { event_code: string; name: string } | null;
    return {
      id: s.id,
      eventId: s.event_id,
      eventCode: evt?.event_code ?? "",
      eventName: evt?.name ?? "",
      settledAt: s.settled_at,
      totalTransferredQty: roundQty(s.total_transferred_qty).toFixed(2),
      totalSoldQty: roundQty(s.total_sold_qty).toFixed(2),
      totalReturnedQty: roundQty(s.total_returned_qty).toFixed(2),
      totalWastedQty: roundQty(s.total_wasted_qty).toFixed(2),
      wastagePercent: String(s.wastage_percent),
      cashSales: roundMoney(s.cash_sales).toFixed(2),
      upiSales: roundMoney(s.upi_sales).toFixed(2),
      otherSales: roundMoney(s.other_sales).toFixed(2),
      totalRevenue: roundMoney(s.total_revenue).toFixed(2),
      totalCogs: roundMoney(s.total_cogs).toFixed(2),
      wastageLoss: roundMoney(s.wastage_loss).toFixed(2),
      totalExpenses: roundMoney(s.total_expenses).toFixed(2),
      grossProfit: roundMoney(s.gross_profit).toFixed(2),
      netProfit: roundMoney(s.net_profit).toFixed(2),
      actualCashCounted: roundMoney(s.actual_cash_counted).toFixed(2),
      actualUpiReceived: roundMoney(s.actual_upi_received).toFixed(2),
      paymentVariance: roundMoney(s.payment_variance).toFixed(2),
      notes: s.notes,
    };
  });
}
