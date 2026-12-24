import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getOrdersAnalytics } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function OrdersAnalyticsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "orders.view")) {
    return <AccessDeniedCard permission="orders.view" />;
  }

  const stats = await getOrdersAnalytics(ctx.businessId);
  const tabs = NAV_ITEMS.find((i) => i.id === "orders")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Analytics"
        description="Live sales value, collections, and pending balances aggregated directly from orders (cancelled orders excluded from revenue)."
        badge="Live DB Totals"
        tabs={tabs}
        activeHref="/orders/analytics"
      />
      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Total Orders</CardDescription></CardHeader><CardContent><p className="text-2xl font-bold tabular-nums">{stats.totalOrders}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Order Value</CardDescription></CardHeader><CardContent><p className="text-2xl font-bold tabular-nums">{formatINR(stats.totalRevenue)}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Collected</CardDescription></CardHeader><CardContent><p className="text-2xl font-bold tabular-nums text-emerald-800">{formatINR(stats.totalCollected)}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Pending Due</CardDescription></CardHeader><CardContent><p className="text-2xl font-bold tabular-nums text-amber-800">{formatINR(stats.totalPending)}</p></CardContent></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">By Channel</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {stats.byChannel.length === 0 ? (
              <p className="text-muted-foreground text-xs">No order data yet.</p>
            ) : (
              stats.byChannel.map((c) => (
                <div key={c.channel} className="flex justify-between rounded-lg border border-border px-3 py-2">
                  <span className="capitalize">{c.channel.replace("_", " ")} ({c.count})</span>
                  <span className="tabular-nums font-medium">{formatINR(c.total)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">By Status</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {stats.byStatus.length === 0 ? (
              <p className="text-muted-foreground text-xs">No order data yet.</p>
            ) : (
              stats.byStatus.map((s) => (
                <div key={s.status} className="flex justify-between rounded-lg border border-border px-3 py-2">
                  <span className="capitalize">{s.status.replace(/_/g, " ")}</span>
                  <span className="tabular-nums font-medium">{s.count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
