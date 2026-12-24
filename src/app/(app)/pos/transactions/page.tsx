import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listPosTransactions } from "@/modules/pos";

export const dynamic = "force-dynamic";

export default async function PosTransactionsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "pos.view")) {
    return <AccessDeniedCard permission="pos.view" />;
  }

  const txns = await listPosTransactions(ctx.businessId);
  const tabs = NAV_ITEMS.find((i) => i.id === "pos")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS Transactions"
        description="Completed counter bills with split payment legs and receipt access."
        badge={`${txns.length} Bills`}
        tabs={tabs}
        activeHref="/pos/transactions"
      />
      <Card>
        <CardContent className="p-0">
          {txns.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No POS bills yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-cream-soft/40 text-left text-xs uppercase text-cocoa-muted">
                    <th className="py-2.5 pl-4 pr-4">Bill / Receipt</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Payment Legs</th>
                    <th className="py-2.5 pr-4 text-right">Total</th>
                    <th className="py-2.5 pr-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {txns.map((t) => (
                    <tr key={t.id} className="hover:bg-sand-soft/25">
                      <td className="py-3 pl-4 pr-4">
                        <span className="font-mono font-medium">{t.invoiceNumber ?? t.orderNumber}</span>
                        <span className="block text-[11px] text-muted-foreground">
                          {new Date(t.orderDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                        </span>
                      </td>
                      <td className="py-3 pr-4">{t.customerName}</td>
                      <td className="py-3 pr-4">
                        <div className="flex flex-wrap gap-1">
                          {t.legs.map((leg, i) => (
                            <Badge key={i} variant="outline" className="text-[10px]">
                              {leg.method.toUpperCase()} {formatINR(leg.amount)}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium">{formatINR(t.totalAmount)}</td>
                      <td className="py-3 pr-4 text-right">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/orders/${t.id}`}>
                            Receipt <ArrowRight className="h-3.5 w-3.5" />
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
