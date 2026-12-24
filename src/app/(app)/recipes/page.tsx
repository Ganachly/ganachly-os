import Link from "next/link";
import { Calculator, GitBranch, Plus } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { listRecipes } from "@/modules/recipes";

export const dynamic = "force-dynamic";

export default async function RecipesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "recipes.view")) {
    return <AccessDeniedCard permission="recipes.view" />;
  }
  const recipes = await listRecipes(ctx.businessId);
  const canManage = ctx.permissions.includes("recipes.manage");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Recipes & Formulations</h1>
          <p className="text-sm text-[#4A281C]/70">
            Versioned eggless bakery recipes with decimal-safe batch scaling and historical cost snapshots.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/recipes/costing">
              <Calculator className="mr-1.5 h-4 w-4" />
              Costing Matrix
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/recipes/versions">
              <GitBranch className="mr-1.5 h-4 w-4" />
              Versions
            </Link>
          </Button>
          {canManage && (
            <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
              <Link href="/recipes/new">
                <Plus className="mr-1.5 h-4 w-4" />
                New Recipe
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Recipe / Code</th>
              <th className="px-4 py-3">Linked Product</th>
              <th className="px-4 py-3">Version & Yield</th>
              <th className="px-4 py-3 text-right">Batch Cost</th>
              <th className="px-4 py-3 text-right">Unit Cost</th>
              <th className="px-4 py-3 text-right">Gross Margin</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {recipes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No recipes created yet. Create your first formulation to unlock automatic costing, scaling, and production planning.
                </td>
              </tr>
            ) : (
              recipes.map((r) => (
                <tr key={r.id} className="hover:bg-[#FFF4E3]/30">
                  <td className="px-4 py-3">
                    <Link href={`/recipes/${r.id}`} className="font-medium text-[#4A281C] hover:underline">
                      {r.name}
                    </Link>
                    <div className="text-xs text-[#4A281C]/60">
                      {r.code} · {r.ingredientCount} ingredients
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#4A281C]/80">{r.productName ?? "Sub-recipe / Unlinked"}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="border-[#C58B55]/40">
                      v{r.currentVersionNumber ?? 1}
                    </Badge>{" "}
                    <span className="text-xs text-[#4A281C]/70">
                      {r.yieldQty ? `${Number(r.yieldQty)} ${r.yieldUnitCode}` : "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(r.calculatedBatchCost)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-[#4A281C]">
                    {formatINR(r.calculatedUnitCost)}
                    {r.latestOverrideUnitCost && (
                      <div className="text-[11px] text-amber-700">
                        Override: {formatINR(r.latestOverrideUnitCost)}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {r.grossMarginPercent != null ? (
                      <Badge className={Number(r.grossMarginPercent) >= 45 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                        {r.grossMarginPercent}%
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/recipes/${r.id}`}>Open / Scale</Link>
                    </Button>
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
