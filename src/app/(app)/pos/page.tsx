import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listProducts } from "@/modules/products";
import { listCustomers } from "@/modules/customers";
import { getOpenShift, PosTerminal } from "@/modules/pos";

export const dynamic = "force-dynamic";

export default async function PosPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "pos.view")) {
    return <AccessDeniedCard permission="pos.view" />;
  }

  const [products, customers, activeShift] = await Promise.all([
    listProducts(ctx.businessId, { availableOnly: true }),
    userHasPermission(ctx, "customers.view") ? listCustomers(ctx.businessId) : Promise.resolve([]),
    getOpenShift(ctx.businessId),
  ]);
  const tabs = NAV_ITEMS.find((i) => i.id === "pos")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS Terminal"
        description="Fast bakery counter & stall billing with split Cash/UPI/Card payments and resilient offline sync queueing."
        badge="Offline-ready Queue"
        tabs={tabs}
        activeHref="/pos"
      />
      <PosTerminal
        initialProducts={products.map((p) => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          categoryName: p.categoryName,
          sellingPrice: p.sellingPrice,
          gstRatePercent: p.gstRatePercent,
          taxInclusive: p.taxInclusive,
        }))}
        customers={customers.map((c) => ({ id: c.id, fullName: c.fullName }))}
        activeShift={activeShift}
        canSell={userHasPermission(ctx, "pos.sell")}
      />
    </div>
  );
}
