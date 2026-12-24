import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { CustomerDetailClient, getCustomerDetail } from "@/modules/customers";

export const dynamic = "force-dynamic";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "customers.view")) {
    return <AccessDeniedCard permission="customers.view" />;
  }

  const { id } = await params;
  const detail = await getCustomerDetail(ctx.businessId, id);
  if (!detail) notFound();

  const tabs = NAV_ITEMS.find((i) => i.id === "customers")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={detail.customer.fullName}
        description={`${detail.customer.customerCode} · ${detail.customer.phone ?? "No phone"} · State ${detail.customer.stateCode}`}
        badge={detail.customer.orderCount >= 2 ? "Repeat Customer" : "Customer"}
        tabs={tabs}
        activeHref="/customers"
      />
      <CustomerDetailClient
        {...detail}
        canManage={userHasPermission(ctx, "customers.manage")}
      />
    </div>
  );
}
