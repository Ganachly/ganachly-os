import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { CustomersDirectory, listCustomers } from "@/modules/customers";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "customers.view")) {
    return <AccessDeniedCard permission="customers.view" />;
  }

  const customers = await listCustomers(ctx.businessId);
  const tabs = NAV_ITEMS.find((i) => i.id === "customers")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Directory"
        description="Manage CRM profiles, repeat customers, marketing consent, order history, and CSV exports."
        badge={`${customers.length} Customers`}
        tabs={tabs}
        activeHref="/customers"
      />
      <CustomersDirectory
        customers={customers}
        canManage={userHasPermission(ctx, "customers.manage")}
        canExport={userHasPermission(ctx, "customers.export")}
      />
    </div>
  );
}
