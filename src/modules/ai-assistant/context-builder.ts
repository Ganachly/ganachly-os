import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { UserContext } from "@/lib/auth/session";
import { roundMoney, roundQty, toDecimal } from "@/lib/decimal";
import { resolveDashboardDateRange } from "@/modules/dashboard";
import type { AuthorizedBusinessContext } from "./types";

/**
 * Builds a strictly permission-scoped, real-database business snapshot for the
 * asking user. Never includes secrets, credentials, or unauthorized payroll/finance rows.
 */
export async function buildAuthorizedBusinessContext(
  ctx: UserContext,
  rangeInput: { preset?: string; from?: string; to?: string }
): Promise<AuthorizedBusinessContext> {
  const perms = new Set(ctx.permissions);
  const range = resolveDashboardDateRange(rangeInput);
  const supabase = await createServerSupabaseClient();

  const permittedDomains: string[] = [];
  const restrictedDomains: string[] = [];
  const dataNotes: string[] = [
    "All monetary values are INR (₹). Timestamps follow Asia/Kolkata (IST).",
    "Revenue (billed orders) is strictly distinct from Collections (payments received) and Net Profit.",
  ];

  const context: AuthorizedBusinessContext = {
    businessName: ctx.businessName,
    currency: "INR",
    timezone: "Asia/Kolkata",
    dateRangeLabel: range.label,
    from: range.from,
    to: range.to,
    permittedDomains,
    restrictedDomains,
    dataNotes,
  };

  const tasks: Promise<void>[] = [];

  if (perms.has("orders.view") || perms.has("pos.view")) {
    permittedDomains.push("sales");
    tasks.push(
      (async () => {
        const [{ data: orders }, { data: payments }, { data: dueOrders }] = await Promise.all([
          supabase
            .from("orders")
            .select("total_amount")
            .eq("business_id", ctx.businessId)
            .not("order_status", "in", "(cancelled,refunded)")
            .gte("order_date", `${range.from}T00:00:00+05:30`)
            .lte("order_date", `${range.to}T23:59:59+05:30`),
          supabase
            .from("payments")
            .select("payment_method, amount")
            .eq("business_id", ctx.businessId)
            .gte("received_at", `${range.from}T00:00:00+05:30`)
            .lte("received_at", `${range.to}T23:59:59+05:30`),
          supabase
            .from("orders")
            .select("balance_due")
            .eq("business_id", ctx.businessId)
            .not("order_status", "in", "(cancelled,refunded)")
            .gt("balance_due", 0),
        ]);

        const billed = (orders ?? []).reduce((a, o) => a.plus(o.total_amount), toDecimal(0));
        const receivables = (dueOrders ?? []).reduce((a, o) => a.plus(o.balance_due ?? 0), toDecimal(0));
        let cash = toDecimal(0);
        let upi = toDecimal(0);
        let bank = toDecimal(0);
        for (const p of payments ?? []) {
          if (p.payment_method === "cash") cash = cash.plus(p.amount);
          else if (p.payment_method === "upi") upi = upi.plus(p.amount);
          else bank = bank.plus(p.amount);
        }

        context.sales = {
          orderCount: (orders ?? []).length,
          billedRevenueINR: roundMoney(billed).toFixed(2),
          collectedPaymentsINR: roundMoney(cash.plus(upi).plus(bank)).toFixed(2),
          cashCollectedINR: roundMoney(cash).toFixed(2),
          upiCollectedINR: roundMoney(upi).toFixed(2),
          bankOrCardCollectedINR: roundMoney(bank).toFixed(2),
          receivablesINR: roundMoney(receivables).toFixed(2),
        };
      })()
    );
  } else {
    restrictedDomains.push("sales");
  }

  if (perms.has("inventory.view")) {
    permittedDomains.push("inventory");
    tasks.push(
      (async () => {
        const plus7 = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
          new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        );
        const [{ data: items }, { data: batches }] = await Promise.all([
          supabase
            .from("inventory_items")
            .select("name, current_qty, reorder_level")
            .eq("business_id", ctx.businessId)
            .eq("is_active", true)
            .limit(200),
          supabase
            .from("inventory_batches")
            .select("id")
            .eq("business_id", ctx.businessId)
            .eq("status", "active")
            .gt("remaining_qty", 0)
            .lte("expiry_date", plus7),
        ]);

        const low = (items ?? []).filter(
          (i) =>
            toDecimal(i.reorder_level).greaterThan(0) &&
            toDecimal(i.current_qty).lessThanOrEqualTo(toDecimal(i.reorder_level))
        );

        context.inventory = {
          activeItemsCount: (items ?? []).length,
          lowStockItems: low.slice(0, 10).map((i) => ({
            name: i.name,
            currentQty: roundQty(i.current_qty).toFixed(2),
            reorderLevel: roundQty(i.reorder_level).toFixed(2),
          })),
          expiringWithin7DaysCount: (batches ?? []).length,
        };
      })()
    );
  } else {
    restrictedDomains.push("inventory");
  }

  if (perms.has("finance.view")) {
    permittedDomains.push("finance");
    tasks.push(
      (async () => {
        const [{ data: expenses }, { data: payables }] = await Promise.all([
          supabase
            .from("expenses")
            .select("total_amount")
            .eq("business_id", ctx.businessId)
            .gte("expense_date", range.from)
            .lte("expense_date", range.to),
          supabase
            .from("supplier_invoices")
            .select("balance_due")
            .eq("business_id", ctx.businessId)
            .gt("balance_due", 0),
        ]);
        const expTot = (expenses ?? []).reduce((a, e) => a.plus(e.total_amount), toDecimal(0));
        const payTot = (payables ?? []).reduce((a, p) => a.plus(p.balance_due ?? 0), toDecimal(0));
        const billed = context.sales ? toDecimal(context.sales.billedRevenueINR) : toDecimal(0);

        context.finance = {
          expensesTotalINR: roundMoney(expTot).toFixed(2),
          supplierPayablesINR: roundMoney(payTot).toFixed(2),
          estimatedNetCashflowINR: roundMoney(billed.minus(expTot)).toFixed(2),
        };
      })()
    );
  } else {
    restrictedDomains.push("finance");
  }

  if (perms.has("recipes.view")) {
    permittedDomains.push("recipes");
    tasks.push(
      (async () => {
        const { data: snaps } = await supabase
          .from("recipe_cost_snapshots")
          .select("total_batch_cost, cost_per_unit, recipes(name)")
          .eq("business_id", ctx.businessId)
          .order("created_at", { ascending: false })
          .limit(10);

        context.recipes = {
          activeRecipesCount: (snaps ?? []).length,
          sampleCosts: (snaps ?? []).map((s) => ({
            name: (s.recipes as { name: string } | null)?.name ?? "Recipe",
            batchCostINR: roundMoney(s.total_batch_cost ?? 0).toFixed(2),
            yieldQty: roundMoney(s.cost_per_unit ?? 0).toFixed(2),
          })),
        };
      })()
    );
  } else {
    restrictedDomains.push("recipes");
  }

  if (perms.has("events.view")) {
    permittedDomains.push("events");
    tasks.push(
      (async () => {
        const { data: settled } = await supabase
          .from("event_settlements")
          .select(
            "total_revenue, total_expenses, net_profit, wastage_percent, events!event_settlements_event_id_fkey(name)"
          )
          .eq("business_id", ctx.businessId)
          .order("settled_at", { ascending: false })
          .limit(5);

        const latest = settled?.[0];
        context.events = {
          settledEventsCount: (settled ?? []).length,
          latestEvent: latest
            ? {
                name: (latest.events as { name: string } | null)?.name ?? "Event",
                revenueINR: roundMoney(latest.total_revenue).toFixed(2),
                expensesINR: roundMoney(latest.total_expenses).toFixed(2),
                netProfitINR: roundMoney(latest.net_profit).toFixed(2),
                wastagePercent: String(latest.wastage_percent),
              }
            : undefined,
        };
      })()
    );
  } else {
    restrictedDomains.push("events");
  }

  // Payroll is intentionally never sent to external AI providers.
  restrictedDomains.push("payroll");

  await Promise.all(tasks);
  return context;
}
