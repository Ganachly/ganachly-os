import Link from "next/link";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { listRecipes } from "@/modules/recipes";

export const dynamic = "force-dynamic";

export default async function RecipeCostingPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "recipes.view")) {
    return <AccessDeniedCard permission="recipes.view" />;
  }
  const recipes = await listRecipes(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Recipe Costing & Margins</h1>
        <p className="text-sm text-[#4A281C]/70">
          Live ingredient + packaging + labor + overhead unit cost compared against linked product selling prices.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Recipe</th>
              <th className="px-4 py-3 text-right">Yield</th>
              <th className="px-4 py-3 text-right">Batch Cost</th>
              <th className="px-4 py-3 text-right">Unit Cost</th>
              <th className="px-4 py-3 text-right">Selling Price</th>
              <th className="px-4 py-3 text-right">Margin</th>
              <th className="px-4 py-3 text-right">Owner Override</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {recipes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No recipes yet. Add a recipe to view margin analysis.
                </td>
              </tr>
            ) : (
              recipes.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <Link href={`/recipes/${r.id}`} className="font-medium text-[#4A281C] hover:underline">
                      {r.name}
                    </Link>
                    <div className="text-xs text-[#4A281C]/60">{r.code}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {r.yieldQty ? `${Number(r.yieldQty)} ${r.yieldUnitCode}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(r.calculatedBatchCost)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium">{formatINR(r.calculatedUnitCost)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {r.sellingPrice ? formatINR(r.sellingPrice) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {r.grossMarginPercent != null ? (
                      <Badge className={Number(r.grossMarginPercent) >= 45 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                        {r.grossMarginPercent}%
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-amber-800">
                    {r.latestOverrideUnitCost ? formatINR(r.latestOverrideUnitCost) : "—"}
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
