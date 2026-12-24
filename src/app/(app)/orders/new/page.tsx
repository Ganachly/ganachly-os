import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listProducts } from "@/modules/products";
import { listCustomers } from "@/modules/customers";
import { NewOrderForm } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "orders.create")) {
    return <AccessDeniedCard permission="orders.create" />;
  }

  const [products, customers] = await Promise.all([
    listProducts(ctx.businessId, { availableOnly: true }),
    listCustomers(ctx.businessId),
  ]);
  const tabs = NAV_ITEMS.find((i) => i.id === "orders")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="New Order"
        description="Create a customer order with frozen line prices, automatic GST calculation, and optional advance payment."
        tabs={tabs}
        activeHref="/orders/new"
      />
      <NewOrderForm
        products={products}
        customers={customers}
        supplierStateCode="06"
      />
    </div>
  );
}
