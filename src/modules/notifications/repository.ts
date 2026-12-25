import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { UserContext } from "@/lib/auth/session";
import { toDecimal } from "@/lib/decimal";
import type {
  LiveAlertItem,
  NotificationCategory,
  NotificationPreferenceRow,
  StoredNotificationRow,
} from "./types";

function getIstDatePlusDays(days: number): string {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

/**
 * Isolated permission-gated live operational alert scan.
 * Each source runs inside its own try/catch so one failed query never crashes others.
 */
export async function listLiveOperationalAlerts(
  ctx: UserContext
): Promise<LiveAlertItem[]> {
  const perms = new Set(ctx.permissions);
  const supabase = await createServerSupabaseClient();
  const todayIST = getIstDatePlusDays(0);
  const plus7 = getIstDatePlusDays(7);
  const plus14 = getIstDatePlusDays(14);
  const alerts: LiveAlertItem[] = [];
  const tasks: Promise<void>[] = [];

  if (perms.has("orders.view")) {
    tasks.push(
      (async () => {
        try {
          const { data } = await supabase
            .from("orders")
            .select("id, order_number, balance_due, order_status")
            .eq("business_id", ctx.businessId)
            .not("order_status", "in", "(completed,cancelled,refunded)")
            .limit(25);

          for (const o of data ?? []) {
            if (toDecimal(o.balance_due ?? 0).greaterThan(0)) {
              alerts.push({
                dedupKey: `order_due_${o.id}_${todayIST}`,
                category: "payment",
                severity: "warning",
                requiredPermission: "orders.view",
                title: `Pending payment on ${o.order_number}`,
                message: `Balance due ₹${o.balance_due} · status ${o.order_status.replace(/_/g, " ")}.`,
                actionHref: `/orders/${o.id}`,
              });
            }
          }
        } catch {
          // Isolated
        }
      })()
    );
  }

  if (perms.has("inventory.view")) {
    tasks.push(
      (async () => {
        try {
          const { data: items } = await supabase
            .from("inventory_items")
            .select("id, name, current_qty, reorder_level")
            .eq("business_id", ctx.businessId)
            .eq("is_active", true)
            .limit(100);

          for (const it of items ?? []) {
            if (
              toDecimal(it.reorder_level).greaterThan(0) &&
              toDecimal(it.current_qty).lessThanOrEqualTo(toDecimal(it.reorder_level))
            ) {
              alerts.push({
                dedupKey: `low_stock_${it.id}_${todayIST}`,
                category: "inventory",
                severity: toDecimal(it.current_qty).isZero() ? "critical" : "warning",
                requiredPermission: "inventory.view",
                title: `Low stock: ${it.name}`,
                message: `On hand ${it.current_qty} (reorder level ${it.reorder_level}).`,
                actionHref: "/inventory/items",
              });
            }
          }

          const { data: batches } = await supabase
            .from("inventory_batches")
            .select("id, batch_number, expiry_date, remaining_qty")
            .eq("business_id", ctx.businessId)
            .eq("status", "active")
            .gt("remaining_qty", 0)
            .lte("expiry_date", plus7)
            .limit(20);

          for (const b of batches ?? []) {
            alerts.push({
              dedupKey: `expiry_${b.id}_${todayIST}`,
              category: "expiry",
              severity: (b.expiry_date ?? "") <= todayIST ? "critical" : "warning",
              requiredPermission: "inventory.view",
              title: `Expiring batch ${b.batch_number}`,
              message: `Remaining qty ${b.remaining_qty} · expires ${b.expiry_date}.`,
              actionHref: "/inventory/expiry",
            });
          }
        } catch {
          // Isolated
        }
      })()
    );
  }

  if (perms.has("purchases.view")) {
    tasks.push(
      (async () => {
        try {
          const { data } = await supabase
            .from("supplier_invoices")
            .select("id, internal_bill_number, due_date, balance_due")
            .eq("business_id", ctx.businessId)
            .gt("balance_due", 0)
            .lte("due_date", todayIST)
            .limit(20);

          for (const inv of data ?? []) {
            alerts.push({
              dedupKey: `supp_due_${inv.id}_${todayIST}`,
              category: "purchase",
              severity: "warning",
              requiredPermission: "purchases.view",
              title: `Supplier bill due: ${inv.internal_bill_number}`,
              message: `Outstanding ₹${inv.balance_due} · due ${inv.due_date}.`,
              actionHref: "/purchases/invoices",
            });
          }
        } catch {
          // Isolated
        }
      })()
    );
  }

  if (perms.has("assets.view")) {
    tasks.push(
      (async () => {
        try {
          const { data } = await supabase
            .from("assets")
            .select("id, asset_code, name, next_maintenance_date")
            .eq("business_id", ctx.businessId)
            .eq("status", "active")
            .not("next_maintenance_date", "is", null)
            .lte("next_maintenance_date", plus14)
            .limit(20);

          for (const a of data ?? []) {
            alerts.push({
              dedupKey: `maint_${a.id}_${todayIST}`,
              category: "maintenance",
              severity: (a.next_maintenance_date ?? "") <= todayIST ? "critical" : "info",
              requiredPermission: "assets.view",
              title: `Service due: ${a.name}`,
              message: `${a.asset_code} scheduled maintenance on ${a.next_maintenance_date}.`,
              actionHref: `/assets/${a.id}`,
            });
          }
        } catch {
          // Isolated
        }
      })()
    );
  }

  if (perms.has("employees.view")) {
    tasks.push(
      (async () => {
        try {
          const { data } = await supabase
            .from("employee_tasks")
            .select("id, title, due_date, priority")
            .eq("business_id", ctx.businessId)
            .in("status", ["pending", "in_progress"])
            .lte("due_date", todayIST)
            .limit(15);

          for (const t of data ?? []) {
            alerts.push({
              dedupKey: `task_${t.id}_${todayIST}`,
              category: "employee",
              severity: t.priority === "urgent" ? "critical" : "info",
              requiredPermission: "employees.view",
              title: `Staff task due: ${t.title}`,
              message: `Priority ${t.priority} · due ${t.due_date}.`,
              actionHref: "/employees/tasks",
            });
          }
        } catch {
          // Isolated
        }
      })()
    );
  }

  if (perms.has("production.view")) {
    tasks.push(
      (async () => {
        try {
          const { data } = await supabase
            .from("production_batches")
            .select("id, batch_number, status")
            .eq("business_id", ctx.businessId)
            .in("status", ["planned", "in_progress", "quality_check"])
            .limit(15);

          for (const b of data ?? []) {
            alerts.push({
              dedupKey: `prod_${b.id}_${todayIST}`,
              category: "production",
              severity: "info",
              requiredPermission: "production.view",
              title: `Open production batch ${b.batch_number}`,
              message: `Current status: ${b.status.replace(/_/g, " ")}.`,
              actionHref: "/production/batches",
            });
          }
        } catch {
          // Isolated
        }
      })()
    );
  }

  await Promise.all(tasks);
  return alerts;
}

export async function listStoredNotifications(
  businessId: string
): Promise<StoredNotificationRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("notifications")
    .select("id, category, severity, title, message, action_href, is_read, read_at, created_at")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((n) => ({
    id: n.id,
    category: n.category as NotificationCategory,
    severity: n.severity as StoredNotificationRow["severity"],
    title: n.title,
    message: n.message,
    actionHref: n.action_href,
    isRead: n.is_read,
    readAt: n.read_at,
    createdAt: n.created_at,
  }));
}

export async function listNotificationPreferences(
  businessId: string,
  userId: string
): Promise<NotificationPreferenceRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("notification_preferences")
    .select("category, in_app_enabled")
    .eq("business_id", businessId)
    .eq("user_id", userId);

  return (data ?? []).map((p) => ({
    category: p.category as NotificationCategory,
    inAppEnabled: p.in_app_enabled,
  }));
}
