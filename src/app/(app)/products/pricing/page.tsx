import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listProducts, PricingTable } from "@/modules/products";

export const dynamic = "force-dynamic";

export default async function ProductsPricingPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "products.view")) {
    return <AccessDeniedCard permission="products.view" />;
  }

  const products = await listProducts(ctx.businessId);
  const tabs = NAV_ITEMS.find((i) => i.id === "products")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Pricing & GST"
        description="Inspect taxable value, CGST/SGST splits, and gross profit across all configured products."
        badge="Decimal-safe INR"
        tabs={tabs}
        activeHref="/products/pricing"
      />
      <PricingTable products={products} />
    </div>
  );
}
