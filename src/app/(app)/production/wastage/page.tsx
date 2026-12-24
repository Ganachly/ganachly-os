import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listInventoryItems } from "@/modules/inventory";
import {
  WastageClient,
  listProductionBatches,
  listWastageRecords,
} from "@/modules/production";

export const dynamic = "force-dynamic";

export default async function ProductionWastagePage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "production.view")) {
    return <AccessDeniedCard permission="production.view" />;
  }
  const [records, items, batches] = await Promise.all([
    listWastageRecords(ctx.businessId),
    listInventoryItems(ctx.businessId),
    listProductionBatches(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Wastage & Expiry Write-Offs</h1>
        <p className="text-sm text-[#4A281C]/70">
          Atomically deducts lost stock via FEFO and tracks estimated monetary loss in INR.
        </p>
      </div>
      <WastageClient
        records={records}
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          sku: i.sku,
          baseUnitId: i.baseUnitId,
          baseUnitCode: i.baseUnitCode,
        }))}
        batches={batches}
        canRecord={
          ctx.permissions.includes("production.execute") ||
          ctx.permissions.includes("production.qc") ||
          ctx.permissions.includes("inventory.adjust")
        }
      />
    </div>
  );
}
