import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { getOrderDetail, OrderDetailClient } from "@/modules/orders";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requirePageAuth();
  if (
    !userHasPermission(ctx, "orders.view") &&
    !userHasPermission(ctx, "pos.view")
  ) {
    return <AccessDeniedCard permission="orders.view" />;
  }

  const { id } = await params;
  const detail = await getOrderDetail(ctx.businessId, id);
  if (!detail) notFound();

  const tabs = NAV_ITEMS.find((i) => i.id === "orders")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={detail.order.orderNumber}
        description={`${detail.order.customerName} · ${detail.order.channel.replace("_", " ")} · ${detail.order.fulfillmentType}`}
        badge={detail.order.orderStatus.replace(/_/g, " ")}
        tabs={tabs}
        activeHref="/orders"
      />
      <OrderDetailClient
        detail={detail}
        canEdit={userHasPermission(ctx, "orders.edit")}
        canRefund={
          userHasPermission(ctx, "orders.refund") ||
          userHasPermission(ctx, "pos.refund")
        }
      />
    </div>
  );
}
