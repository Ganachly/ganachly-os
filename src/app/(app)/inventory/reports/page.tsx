import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR, roundMoney, toDecimal } from "@/lib/decimal";
import { listInventoryItems } from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryReportsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const items = await listInventoryItems(ctx.businessId);

  const byCategory = new Map<string, { count: number; value: ReturnType<typeof toDecimal>; low: number }>();
  let grandTotal = toDecimal(0);

  for (const item of items) {
    const entry = byCategory.get(item.categoryName) ?? { count: 0, value: toDecimal(0), low: 0 };
    entry.count += 1;
    entry.value = entry.value.plus(toDecimal(item.stockValue));
    if (item.isLowStock) entry.low += 1;
    byCategory.set(item.categoryName, entry);
    grandTotal = grandTotal.plus(toDecimal(item.stockValue));
  }

  const rows = Array.from(byCategory.entries()).sort((a, b) =>
    b[1].value.comparedTo(a[1].value)
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Inventory Valuation Report</h1>
        <p className="text-sm text-[#4A281C]/70">
          Weighted average stock valuation by category calculated from real database records (INR).
        </p>
      </div>

      <div className="rounded-xl border border-[#4A281C]/15 bg-[#FFF4E3]/60 p-5">
        <div className="text-xs font-semibold uppercase tracking-wide text-[#4A281C]/65">
          Total Inventory Valuation
        </div>
        <div className="mt-1 text-3xl font-bold text-[#4A281C]">{formatINR(grandTotal)}</div>
        <div className="mt-1 text-xs text-[#4A281C]/60">Across {items.length} tracked SKUs</div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">SKUs</th>
              <th className="px-4 py-3 text-right">Low Stock SKUs</th>
              <th className="px-4 py-3 text-right">Valuation (₹)</th>
              <th className="px-4 py-3 text-right">Share</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No inventory data available yet.
                </td>
              </tr>
            ) : (
              rows.map(([category, data]) => {
                const share = grandTotal.greaterThan(0)
                  ? roundMoney(data.value.dividedBy(grandTotal).times(100)).toFixed(1)
                  : "0.0";
                return (
                  <tr key={category}>
                    <td className="px-4 py-3 font-medium text-[#4A281C]">{category}</td>
                    <td className="px-4 py-3 text-right font-mono">{data.count}</td>
                    <td className="px-4 py-3 text-right font-mono text-amber-700">{data.low}</td>
                    <td className="px-4 py-3 text-right font-mono font-medium">{formatINR(data.value)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[#4A281C]/70">{share}%</td>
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
