import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  StockAdjustmentForm,
  listInventoryItems,
  listInventoryUnits,
  listStockCounts,
} from "@/modules/inventory";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function InventoryAdjustmentsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const [items, units, counts] = await Promise.all([
    listInventoryItems(ctx.businessId),
    listInventoryUnits(ctx.businessId),
    listStockCounts(ctx.businessId),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">
          Stock Receipts, Issues & Adjustments
        </h1>
        <p className="text-sm text-[#4A281C]/70">
          Every change writes an idempotent, immutable entry in the stock movement ledger.
        </p>
      </div>

      <StockAdjustmentForm
        items={items}
        units={units}
        canAdjust={ctx.permissions.includes("inventory.adjust")}
        canReceive={ctx.permissions.includes("inventory.receive")}
        canIssue={ctx.permissions.includes("inventory.issue")}
      />

      <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-[#4A281C]">Stock Count Sessions</h2>
        {counts.length === 0 ? (
          <p className="text-sm text-[#4A281C]/60">No stock count sessions recorded yet.</p>
        ) : (
          <div className="divide-y divide-[#4A281C]/10">
            {counts.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <div className="font-mono font-medium text-[#4A281C]">{c.countNumber}</div>
                  <div className="text-xs text-[#4A281C]/60">
                    {c.countDate} · {c.itemCount} items
                  </div>
                </div>
                <Badge variant="outline" className="capitalize">{c.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
