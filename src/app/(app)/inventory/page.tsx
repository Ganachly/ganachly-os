import Link from "next/link";
import { AlertTriangle, Boxes, Clock, History, PackageCheck, PlusCircle } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { formatISTDateTime } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getInventorySummaryStats,
  listInventoryBatches,
  listInventoryItems,
  listStockMovements,
} from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const [stats, items, expiringBatches, movements] = await Promise.all([
    getInventorySummaryStats(ctx.businessId),
    listInventoryItems(ctx.businessId, { lowStockOnly: true }),
    listInventoryBatches(ctx.businessId, { expiringWithinDays: 14 }),
    listStockMovements(ctx.businessId, 8),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Inventory Overview</h1>
          <p className="text-sm text-[#4A281C]/70">
            Batch-tracked FEFO ledger for raw materials, packaging, semi-finished and finished goods.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/inventory/items">
              <Boxes className="mr-1.5 h-4 w-4" />
              Items
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/inventory/movements">
              <History className="mr-1.5 h-4 w-4" />
              Ledger
            </Link>
          </Button>
          <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Link href="/inventory/adjustments">
              <PlusCircle className="mr-1.5 h-4 w-4" />
              Post Movement
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase tracking-wide text-[#4A281C]/60">Active SKUs</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{stats.activeItems}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">{stats.totalItems} total items</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase tracking-wide text-[#4A281C]/60">Stock Value (Avg Cost)</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(stats.totalStockValue)}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">Decimal-safe weighted cost</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            Low Stock Alerts
          </div>
          <div className="mt-1 text-2xl font-bold text-amber-900">{stats.lowStockCount}</div>
          <div className="mt-1 text-xs text-amber-800/80">At or below reorder level</div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-rose-800">
            <Clock className="h-3.5 w-3.5" />
            Expiring / Expired
          </div>
          <div className="mt-1 text-2xl font-bold text-rose-900">
            {stats.expiringSoonCount} / {stats.expiredBatchCount}
          </div>
          <div className="mt-1 text-xs text-rose-800/80">Within 14 days / past expiry</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-[#4A281C]">Low Stock Items</h2>
            <Link href="/inventory/items" className="text-xs font-medium text-[#C58B55] hover:underline">
              View all →
            </Link>
          </div>
          {items.length === 0 ? (
            <div className="flex items-center gap-2 py-6 text-sm text-[#4A281C]/60">
              <PackageCheck className="h-4 w-4 text-emerald-600" />
              No items are currently below reorder level.
            </div>
          ) : (
            <div className="divide-y divide-[#4A281C]/10">
              {items.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium text-[#4A281C]">{item.name}</div>
                    <div className="text-xs text-[#4A281C]/60">{item.sku}</div>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-semibold text-amber-800">
                      {Number(item.currentQty)} {item.baseUnitCode}
                    </span>
                    <div className="text-[11px] text-[#4A281C]/55">
                      Reorder: {Number(item.reorderLevel)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-[#4A281C]">Expiring Soon (≤14 days)</h2>
            <Link href="/inventory/expiry" className="text-xs font-medium text-[#C58B55] hover:underline">
              View monitor →
            </Link>
          </div>
          {expiringBatches.length === 0 ? (
            <div className="py-6 text-sm text-[#4A281C]/60">
              No active batches expiring within the next 14 days.
            </div>
          ) : (
            <div className="divide-y divide-[#4A281C]/10">
              {expiringBatches.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium text-[#4A281C]">{b.itemName}</div>
                    <div className="text-xs text-[#4A281C]/60">Batch {b.batchNumber}</div>
                  </div>
                  <div className="text-right">
                    <Badge className={b.daysToExpiry != null && b.daysToExpiry < 0 ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}>
                      {b.daysToExpiry != null && b.daysToExpiry < 0
                        ? `Expired ${Math.abs(b.daysToExpiry)}d ago`
                        : `${b.daysToExpiry}d left`}
                    </Badge>
                    <div className="mt-0.5 font-mono text-xs text-[#4A281C]/70">
                      {Number(b.remainingQty)} {b.unitCode}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#4A281C]">Recent Stock Movements</h2>
          <Link href="/inventory/movements" className="text-xs font-medium text-[#C58B55] hover:underline">
            Full ledger →
          </Link>
        </div>
        {movements.length === 0 ? (
          <p className="py-6 text-sm text-[#4A281C]/60">
            No stock movements posted yet. Add inventory items and post opening balances or receipts.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 text-xs uppercase text-[#4A281C]/60">
                <tr>
                  <th className="py-2 pr-3">Time (IST)</th>
                  <th className="py-2 pr-3">Item</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3 text-right">Qty</th>
                  <th className="py-2 text-right">Balance After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 text-xs text-[#4A281C]/70">{formatISTDateTime(m.createdAt)}</td>
                    <td className="py-2 pr-3 font-medium text-[#4A281C]">{m.itemName}</td>
                    <td className="py-2 pr-3">
                      <Badge variant="outline" className="text-xs capitalize">
                        {m.movementType.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className={`py-2 pr-3 text-right font-mono font-medium ${m.direction === "in" ? "text-emerald-700" : "text-rose-700"}`}>
                      {m.direction === "in" ? "+" : "-"}
                      {Number(m.quantity)} {m.unitCode}
                    </td>
                    <td className="py-2 text-right font-mono text-[#4A281C]">
                      {Number(m.balanceAfter)} {m.unitCode}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
