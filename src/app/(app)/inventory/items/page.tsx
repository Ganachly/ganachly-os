import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  InventoryItemsClient,
  listInventoryCategories,
  listInventoryItems,
  listInventoryUnits,
} from "@/modules/inventory";

export const dynamic = "force-dynamic";

export default async function InventoryItemsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "inventory.view")) {
    return <AccessDeniedCard permission="inventory.view" />;
  }
  const [items, categories, units] = await Promise.all([
    listInventoryItems(ctx.businessId),
    listInventoryCategories(ctx.businessId),
    listInventoryUnits(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Inventory Items</h1>
        <p className="text-sm text-[#4A281C]/70">
          Manage raw materials, dairy, chocolate, packaging, semi-finished, and finished goods SKUs.
        </p>
      </div>
      <InventoryItemsClient
        items={items}
        categories={categories}
        units={units}
        canReceive={ctx.permissions.includes("inventory.receive")}
        canIssue={ctx.permissions.includes("inventory.issue")}
        canAdjust={ctx.permissions.includes("inventory.adjust")}
      />
    </div>
  );
}
