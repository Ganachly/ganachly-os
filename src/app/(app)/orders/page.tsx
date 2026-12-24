import Link from "next/link";
import { Plus, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listOrders } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; channel?: string; search?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "orders.view")) {
    return <AccessDeniedCard permission="orders.view" />;
  }

  const sp = await searchParams;
  const orders = await listOrders(ctx.businessId, {
    status: sp.status,
    channel: sp.channel,
    search: sp.search,
  });
  const tabs = NAV_ITEMS.find((i) => i.id === "orders")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Track custom, WhatsApp, website, phone, event, and walk-in orders separately from payment receipts."
        badge={`${orders.length} Orders`}
        tabs={tabs}
        activeHref="/orders"
        actions={
          userHasPermission(ctx, "orders.create") ? (
            <Button asChild size="sm">
              <Link href="/orders/new">
                <Plus className="h-4 w-4" />
                New Order
              </Link>
            </Button>
          ) : null
        }
      />

      <Card>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No orders recorded yet. Click <strong>New Order</strong> or bill via POS to begin.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-cream-soft/40 text-left text-xs uppercase text-cocoa-muted">
                    <th className="py-2.5 pl-4 pr-4">Order</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Channel</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Payment</th>
                    <th className="py-2.5 pr-4 text-right">Total</th>
                    <th className="py-2.5 pr-4 text-right">Balance</th>
                    <th className="py-2.5 pr-4 text-right">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-sand-soft/25">
                      <td className="py-3 pl-4 pr-4">
                        <span className="font-mono font-medium">{o.orderNumber}</span>
                        <span className="block text-[11px] text-muted-foreground">
                          {new Date(o.orderDate).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="font-medium">{o.customerName}</span>
                        {o.customerPhone ? (
                          <span className="block text-xs text-muted-foreground">{o.customerPhone}</span>
                        ) : null}
                      </td>
                      <td className="py-3 pr-4 text-xs capitalize">{o.channel.replace("_", " ")}</td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline" className="text-[11px]">
                          {o.orderStatus.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={
                            o.paymentStatus === "paid"
                              ? "success"
                              : o.paymentStatus === "partial"
                              ? "warning"
                              : o.paymentStatus === "refunded"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {o.paymentStatus.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium">{formatINR(o.totalAmount)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-xs">{formatINR(o.balanceDue)}</td>
                      <td className="py-3 pr-4 text-right">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/orders/${o.id}`}>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
