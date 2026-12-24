import Link from "next/link";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listRefunds } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function PosRefundsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "pos.view")) {
    return <AccessDeniedCard permission="pos.view" />;
  }

  const allRefunds = await listRefunds(ctx.businessId);
  const posRefunds = allRefunds.filter((r) => r.channel === "pos");
  const tabs = NAV_ITEMS.find((i) => i.id === "pos")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS Refunds"
        description="Audit refunds issued against counter bills. Open any transaction in POS Transactions to issue a new refund."
        badge={`${posRefunds.length} Refunds`}
        tabs={tabs}
        activeHref="/pos/refunds"
      />
      <Card>
        <CardHeader><CardTitle className="text-sm">Refund History</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-xs">
          {posRefunds.length === 0 ? (
            <p className="text-muted-foreground">No POS refunds issued yet.</p>
          ) : (
            posRefunds.map((r) => (
              <Link
                key={r.id}
                href={`/orders/${r.orderId}`}
                className="flex justify-between rounded-lg border border-border p-3 hover:bg-secondary/40"
              >
                <span>
                  <strong className="font-mono">{r.refundNumber}</strong> · {r.orderNumber} · {r.reason}
                </span>
                <span className="tabular-nums font-medium text-red-800">
                  {formatINR(r.amount)} ({r.refundMethod.toUpperCase()})
                </span>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
