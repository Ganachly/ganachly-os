import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  listProductCategories,
  listProducts,
  ProductsCatalog,
} from "@/modules/products";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "products.view")) {
    return <AccessDeniedCard permission="products.view" />;
  }

  const [products, categories] = await Promise.all([
    listProducts(ctx.businessId),
    listProductCategories(ctx.businessId),
  ]);
  const tabs = NAV_ITEMS.find((i) => i.id === "products")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Catalogue"
        description="Configure eggless brownies, cheesecakes, cakes, savoury items, beverages, bundles, and GST rates."
        badge={`${products.length} SKUs`}
        tabs={tabs}
        activeHref="/products"
      />
      <ProductsCatalog
        products={products}
        categories={categories}
        canManage={userHasPermission(ctx, "products.manage")}
      />
    </div>
  );
}
