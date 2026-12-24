import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listInventoryItems } from "@/modules/inventory";
import { PurchaseOrdersClient, listPurchaseOrders, listSuppliers } from "@/modules/purchases";

export const dynamic = "force-dynamic";

export default async function PurchaseOrdersPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "purchases.view")) {
    return <AccessDeniedCard permission="purchases.view" />;
  }
  const [orders, suppliers, items] = await Promise.all([
    listPurchaseOrders(ctx.businessId),
    listSuppliers(ctx.businessId),
    listInventoryItems(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Purchase Orders</h1>
        <p className="text-sm text-[#4A281C]/70">
          GST-calculated POs with CGST/SGST vs IGST split against Haryana (06).
        </p>
      </div>
      <PurchaseOrdersClient
        orders={orders}
        suppliers={suppliers}
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          sku: i.sku,
          baseUnitId: i.baseUnitId,
          baseUnitCode: i.baseUnitCode,
          gstRatePercent: i.gstRatePercent,
        }))}
        canCreate={userHasPermission(ctx, "purchases.create")}
      />
    </div>
  );
}
