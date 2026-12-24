import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listInventoryItems } from "@/modules/inventory";
import {
  GoodsReceivingClient,
  listGoodsReceipts,
  listPurchaseOrders,
  listSuppliers,
} from "@/modules/purchases";

export const dynamic = "force-dynamic";

export default async function PurchaseReceivingPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "purchases.view")) {
    return <AccessDeniedCard permission="purchases.view" />;
  }
  const [grns, suppliers, orders, items] = await Promise.all([
    listGoodsReceipts(ctx.businessId),
    listSuppliers(ctx.businessId),
    listPurchaseOrders(ctx.businessId),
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
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Goods Receiving (GRN)</h1>
        <p className="text-sm text-[#4A281C]/70">
          Atomically receives stock into the Phase 4 FEFO ledger and updates PO receipt status.
        </p>
      </div>
      <GoodsReceivingClient
        grns={grns}
        suppliers={suppliers}
        orders={orders}
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          baseUnitId: i.baseUnitId,
          baseUnitCode: i.baseUnitCode,
        }))}
        canReceive={
          userHasPermission(ctx, "purchases.receive") ||
          userHasPermission(ctx, "inventory.receive")
        }
        todayIso={todayIso}
      />
    </div>
  );
}
