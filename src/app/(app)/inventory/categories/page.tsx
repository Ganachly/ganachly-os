import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  InventoryCategoriesClient,
  listInventoryCategories,
  listInventoryUnits,
  listUnitConversions,
} from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryCategoriesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const [categories, units, conversions] = await Promise.all([
    listInventoryCategories(ctx.businessId),
    listInventoryUnits(ctx.businessId),
    listUnitConversions(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Categories & Units</h1>
        <p className="text-sm text-[#4A281C]/70">
          Configure inventory categories, measurement units, and unit conversion factors (e.g. 1 kg = 1000 g).
        </p>
      </div>
      <InventoryCategoriesClient
        categories={categories}
        units={units}
        conversions={conversions}
        canManage={ctx.permissions.includes("inventory.receive") || ctx.permissions.includes("inventory.adjust")}
      />
    </div>
  );
}
