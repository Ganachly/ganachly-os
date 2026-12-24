import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listInventoryItems } from "@/modules/inventory";
import { listRecipes } from "@/modules/recipes";
import { ProductionBatchesClient, listProductionBatches } from "@/modules/production";

export const dynamic = "force-dynamic";

export default async function ProductionBatchesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "production.view")) {
    return <AccessDeniedCard permission="production.view" />;
  }
  const [batches, recipes, items] = await Promise.all([
    listProductionBatches(ctx.businessId),
    listRecipes(ctx.businessId),
    listInventoryItems(ctx.businessId),
  ]);

  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Production Batches</h1>
        <p className="text-sm text-[#4A281C]/70">
          Scale recipes, reserve raw materials, execute batches, and freeze actual costs upon completion.
        </p>
      </div>
      <ProductionBatchesClient
        batches={batches}
        recipes={recipes.map((r) => ({
          id: r.id,
          name: r.name,
          yieldQty: r.yieldQty,
          yieldUnitCode: r.yieldUnitCode,
        }))}
        finishedItems={items
          .filter((i) => i.itemType === "finished_good" || i.itemType === "semi_finished")
          .map((i) => ({ id: i.id, name: i.name, sku: i.sku }))}
        canPlan={ctx.permissions.includes("production.plan")}
        canExecute={ctx.permissions.includes("production.execute")}
        todayIso={todayIso}
      />
    </div>
  );
}
