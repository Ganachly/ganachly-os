import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { listInventoryBatches } from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryExpiryPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const expiring = await listInventoryBatches(ctx.businessId, { expiringWithinDays: 30 });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Expiry Monitor</h1>
        <p className="text-sm text-[#4A281C]/70">
          Active batches already expired or expiring within the next 30 days. Prioritise these via FEFO or log expiry write-offs.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Batch #</th>
              <th className="px-4 py-3">Expiry Date</th>
              <th className="px-4 py-3">Urgency</th>
              <th className="px-4 py-3 text-right">Remaining</th>
              <th className="px-4 py-3 text-right">Value at Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {expiring.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No active batches expiring within 30 days.
                </td>
              </tr>
            ) : (
              expiring.map((b) => {
                const days = b.daysToExpiry ?? 0;
                return (
                  <tr key={b.id} className="hover:bg-[#FFF4E3]/30">
                    <td className="px-4 py-3 font-medium text-[#4A281C]">{b.itemName}</td>
                    <td className="px-4 py-3 font-mono text-xs">{b.batchNumber}</td>
                    <td className="px-4 py-3">{b.expiryDate}</td>
                    <td className="px-4 py-3">
                      <Badge
                        className={
                          days < 0
                            ? "bg-rose-100 text-rose-800"
                            : days <= 7
                            ? "bg-orange-100 text-orange-800"
                            : "bg-amber-100 text-amber-800"
                        }
                      >
                        {days < 0 ? `Expired (${Math.abs(days)}d ago)` : days === 0 ? "Expires today" : `${days}d left`}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      {Number(b.remainingQty)} {b.unitCode}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-rose-800">
                      {formatINR(b.batchValue)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
