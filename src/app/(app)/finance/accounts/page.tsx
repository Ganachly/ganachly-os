import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { AccountsClient, listAccounts } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceAccountsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const accounts = await listAccounts(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Chart of Accounts</h1>
        <p className="text-sm text-[#4A281C]/70">
          31 system accounts (Assets, Liabilities, Equity, Revenue, COGS, Expenses, GST) plus custom accounts.
        </p>
      </div>
      <AccountsClient
        accounts={accounts}
        canManage={userHasPermission(ctx, "finance.post_journal")}
      />
    </div>
  );
}
