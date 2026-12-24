import Link from "next/link";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listInventoryItems, listInventoryUnits } from "@/modules/inventory";
import { listProducts } from "@/modules/products";
import { RecipeEditorForm } from "@/modules/recipes";

export const dynamic = "force-dynamic";

export default async function NewRecipePage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "recipes.manage")) {
    return <AccessDeniedCard permission="recipes.manage" />;
  }
  const [items, units, products] = await Promise.all([
    listInventoryItems(ctx.businessId),
    listInventoryUnits(ctx.businessId),
    listProducts(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <Link href="/recipes" className="text-xs font-medium text-[#C58B55] hover:underline">
          ← Back to Recipes
        </Link>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#4A281C]">New Recipe Formulation</h1>
        <p className="text-sm text-[#4A281C]/70">
          Link ingredients from inventory to calculate live batch cost, unit cost, and gross margin.
        </p>
      </div>
      <RecipeEditorForm
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          sku: i.sku,
          baseUnitId: i.baseUnitId,
          baseUnitCode: i.baseUnitCode,
        }))}
        units={units.map((u) => ({ id: u.id, code: u.code, name: u.name }))}
        products={products.map((p) => ({ id: p.id, name: p.name }))}
      />
    </div>
  );
}
