import Link from "next/link";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatISTDateTime } from "@/lib/datetime";
import { Badge } from "@/components/ui/badge";
import { listAllRecipeVersions } from "@/modules/recipes";

export const dynamic = "force-dynamic";

export default async function RecipeVersionsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "recipes.view")) {
    return <AccessDeniedCard permission="recipes.view" />;
  }
  const versions = await listAllRecipeVersions(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Recipe Version History</h1>
        <p className="text-sm text-[#4A281C]/70">
          Every formulation change creates a new version so historical batch costing stays immutable.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Recipe</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3">Yield</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Change Notes</th>
              <th className="px-4 py-3">Created (IST)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {versions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No recipe versions logged yet.
                </td>
              </tr>
            ) : (
              versions.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3">
                    <Link href={`/recipes/${v.recipeId}`} className="font-medium text-[#4A281C] hover:underline">
                      {v.recipeName}
                    </Link>
                    <div className="text-xs text-[#4A281C]/60">{v.recipeCode}</div>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    v{v.versionNumber} ({v.versionLabel || "—"})
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {Number(v.yieldQty)} {v.yieldUnitCode}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">{v.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">{v.changeNotes || "—"}</td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/65">{formatISTDateTime(v.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
