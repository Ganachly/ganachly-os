import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  listCustomers,
  listLoyaltyTransactions,
  LoyaltyManager,
} from "@/modules/customers";

export const dynamic = "force-dynamic";

export default async function CustomersLoyaltyPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "customers.view")) {
    return <AccessDeniedCard permission="customers.view" />;
  }

  const [customers, transactions] = await Promise.all([
    listCustomers(ctx.businessId),
    listLoyaltyTransactions(ctx.businessId),
  ]);
  const tabs = NAV_ITEMS.find((i) => i.id === "customers")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Loyalty"
        description="Track points balances and record audited earn, redeem, or expiry adjustments."
        badge="Immutable Ledger"
        tabs={tabs}
        activeHref="/customers/loyalty"
      />
      <LoyaltyManager
        customers={customers}
        transactions={transactions}
        canManage={userHasPermission(ctx, "customers.manage")}
      />
    </div>
  );
}
