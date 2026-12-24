import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listOrders } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function OrdersCalendarPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "orders.view")) {
    return <AccessDeniedCard permission="orders.view" />;
  }

  const orders = await listOrders(ctx.businessId);
  const scheduled = orders.filter(
    (o) => o.scheduledDate && o.orderStatus !== "cancelled"
  );
  const grouped = new Map<string, typeof scheduled>();
  for (const o of scheduled) {
    const key = o.scheduledDate!;
    const list = grouped.get(key) ?? [];
    list.push(o);
    grouped.set(key, list);
  }
  const dates = Array.from(grouped.keys()).sort();
  const tabs = NAV_ITEMS.find((i) => i.id === "orders")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Calendar"
        description="Upcoming pickup and delivery commitments grouped by scheduled date."
        badge={`${scheduled.length} Scheduled`}
        tabs={tabs}
        activeHref="/orders/calendar"
      />
      {dates.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No scheduled pickup or delivery orders yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {dates.map((dateKey) => (
            <Card key={dateKey}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono">{dateKey}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {(grouped.get(dateKey) ?? []).map((o) => (
                  <Link
                    key={o.id}
                    href={`/orders/${o.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-secondary/40"
                  >
                    <div>
                      <p className="font-medium">
                        {o.orderNumber} · {o.customerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {o.fulfillmentType} {o.scheduledTime ? `· ${o.scheduledTime}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{o.orderStatus.replace(/_/g, " ")}</Badge>
                      <span className="tabular-nums font-medium">{formatINR(o.totalAmount)}</span>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
