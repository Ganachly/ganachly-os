import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { listInventoryBatches } from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryBatchesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const batches = await listInventoryBatches(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Inventory Batches (FEFO)</h1>
        <p className="text-sm text-[#4A281C]/70">
          Sorted by earliest expiry first. Outbound movements consume active batches in exact FEFO order.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Batch #</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3 text-right">Initial</th>
              <th className="px-4 py-3 text-right">Remaining</th>
              <th className="px-4 py-3 text-right">Unit Cost</th>
              <th className="px-4 py-3 text-right">Value</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {batches.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No inventory batches yet. Post a stock receipt or opening balance to create batches.
                </td>
              </tr>
            ) : (
              batches.map((b) => (
                <tr key={b.id} className="hover:bg-[#FFF4E3]/30">
                  <td className="px-4 py-3 font-mono font-medium text-[#4A281C]">{b.batchNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{b.itemName}</div>
                    <div className="text-xs text-[#4A281C]/60">{b.itemSku}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {b.expiryDate ?? "—"}
                    {b.daysToExpiry != null && b.status === "active" && (
                      <span className={`ml-1.5 ${b.daysToExpiry < 0 ? "text-rose-700 font-semibold" : b.daysToExpiry <= 14 ? "text-amber-700" : "text-[#4A281C]/50"}`}>
                        ({b.daysToExpiry < 0 ? `${Math.abs(b.daysToExpiry)}d past` : `${b.daysToExpiry}d`})
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#4A281C]/70">
                    {Number(b.initialQty)} {b.unitCode}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-[#4A281C]">
                    {Number(b.remainingQty)} {b.unitCode}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(b.unitCost)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium">{formatINR(b.batchValue)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        b.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : b.status === "depleted"
                          ? "bg-slate-100 text-slate-700"
                          : "bg-rose-100 text-rose-800"
                      }
                    >
                      {b.status}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
