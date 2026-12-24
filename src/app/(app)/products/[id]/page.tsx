import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  getProductDetail,
  listProducts,
  ProductDetailClient,
} from "@/modules/products";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "products.view")) {
    return <AccessDeniedCard permission="products.view" />;
  }

  const { id } = await params;
  const [detail, allProducts] = await Promise.all([
    getProductDetail(ctx.businessId, id),
    listProducts(ctx.businessId),
  ]);

  if (!detail) notFound();

  const tabs = NAV_ITEMS.find((i) => i.id === "products")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={detail.product.name}
        description={`${detail.product.categoryName} · SKU ${detail.product.sku}`}
        badge={detail.product.isAvailable ? "Available" : "Paused"}
        tabs={tabs}
        activeHref="/products"
      />
      <ProductDetailClient
        detail={detail}
        allProducts={allProducts}
        canManage={userHasPermission(ctx, "products.manage")}
      />
    </div>
  );
}
