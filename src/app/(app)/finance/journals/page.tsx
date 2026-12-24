import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { JournalsClient, listAccounts, listJournalEntries } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceJournalsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const [journals, accounts] = await Promise.all([
    listJournalEntries(ctx.businessId, 100),
    listAccounts(ctx.businessId),
  ]);
  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Journal Entries</h1>
        <p className="text-sm text-[#4A281C]/70">
          Immutable double-entry ledger. Corrections use audited reversal entries only.
        </p>
      </div>
      <JournalsClient
        journals={journals}
        accounts={accounts}
        canPost={userHasPermission(ctx, "finance.post_journal")}
        todayIso={todayIso}
      />
    </div>
  );
}
