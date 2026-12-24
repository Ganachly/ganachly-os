import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { formatISTDateTime } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";
import { listStockMovements } from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryMovementsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const movements = await listStockMovements(ctx.businessId, 150);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Stock Movement Ledger</h1>
        <p className="text-sm text-[#4A281C]/70">
          Append-only immutable audit trail of every stock receipt, issue, adjustment, production consume/output, and wastage.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Date (IST)</th>
              <th className="px-4 py-3">Item / Batch</th>
              <th className="px-4 py-3">Movement</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">Total Cost</th>
              <th className="px-4 py-3 text-right">Balance After</th>
              <th className="px-4 py-3">Reason / Ref</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {movements.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  Ledger is empty. Movements will appear here immutably once posted.
                </td>
              </tr>
            ) : (
              movements.map((m) => (
                <tr key={m.id} className="hover:bg-[#FFF4E3]/30">
                  <td className="px-4 py-3 text-xs text-[#4A281C]/70">{formatISTDateTime(m.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{m.itemName}</div>
                    <div className="text-xs text-[#4A281C]/60">
                      {m.itemSku}
                      {m.batchNumber ? ` · ${m.batchNumber}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">
                      {m.movementType.replace(/_/g, " ")}
                    </Badge>
                    {m.isNegativeOverride && (
                      <Badge className="ml-1 bg-rose-100 text-rose-800">Neg Override</Badge>
                    )}
                  </td>
                  <td className={`px-4 py-3 text-right font-mono font-medium ${m.direction === "in" ? "text-emerald-700" : "text-rose-700"}`}>
                    {m.direction === "in" ? "+" : "-"}
                    {Number(m.quantity)} {m.unitCode}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(m.totalCost)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-[#4A281C]">
                    {Number(m.balanceAfter)} {m.unitCode}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/70">
                    {m.referenceNumber ? `[${m.referenceNumber}] ` : ""}
                    {m.reason || "—"}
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
