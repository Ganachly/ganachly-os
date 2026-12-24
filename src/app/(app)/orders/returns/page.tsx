import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listOrders, listRefunds } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function OrdersReturnsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "orders.view")) {
    return <AccessDeniedCard permission="orders.view" />;
  }

  const [orders, refunds] = await Promise.all([
    listOrders(ctx.businessId),
    listRefunds(ctx.businessId),
  ]);
  const cancelled = orders.filter(
    (o) => o.orderStatus === "cancelled" || o.orderStatus === "refunded"
  );
  const tabs = NAV_ITEMS.find((i) => i.id === "orders")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Returns & Refunds"
        description="Audit cancelled orders and processed customer refunds."
        tabs={tabs}
        activeHref="/orders/returns"
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Refunds ({refunds.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {refunds.length === 0 ? (
              <p className="text-muted-foreground">No refunds recorded.</p>
            ) : (
              refunds.map((r) => (
                <Link key={r.id} href={`/orders/${r.orderId}`} className="flex justify-between rounded-lg border border-border p-3 hover:bg-secondary/40">
                  <span>
                    <strong className="font-mono">{r.refundNumber}</strong> · {r.orderNumber}
                    <span className="block text-muted-foreground">{r.reason}</span>
                  </span>
                  <span className="tabular-nums font-medium text-red-800">{formatINR(r.amount)}</span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Cancelled / Refunded Orders ({cancelled.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {cancelled.length === 0 ? (
              <p className="text-muted-foreground">No cancelled orders.</p>
            ) : (
              cancelled.map((o) => (
                <Link key={o.id} href={`/orders/${o.id}`} className="flex justify-between rounded-lg border border-border p-3 hover:bg-secondary/40">
                  <span><strong className="font-mono">{o.orderNumber}</strong> · {o.customerName}</span>
                  <Badge variant="destructive">{o.orderStatus}</Badge>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
