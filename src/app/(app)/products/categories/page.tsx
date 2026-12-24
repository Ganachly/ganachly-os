import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { CategoriesManager, listProductCategories } from "@/modules/products";

export const dynamic = "force-dynamic";

export default async function ProductsCategoriesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "products.view")) {
    return <AccessDeniedCard permission="products.view" />;
  }

  const categories = await listProductCategories(ctx.businessId);
  const tabs = NAV_ITEMS.find((i) => i.id === "products")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Categories"
        description="Organise Ganachly products for catalogue browsing, POS filters, and sales reporting."
        badge={`${categories.length} Categories`}
        tabs={tabs}
        activeHref="/products/categories"
      />
      <CategoriesManager
        categories={categories}
        canManage={userHasPermission(ctx, "products.manage")}
      />
    </div>
  );
}
