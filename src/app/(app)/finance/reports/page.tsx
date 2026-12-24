import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import {
  BankReconciliationClient,
  getFinancialStatements,
  listBankAccounts,
  listReconciliations,
} from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceReportsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view") && !userHasPermission(ctx, "finance.reports")) {
    return <AccessDeniedCard permission="finance.reports" />;
  }
  const [{ trialBalance }, bankAccounts, reconciliations] = await Promise.all([
    getFinancialStatements(ctx.businessId),
    listBankAccounts(ctx.businessId),
    listReconciliations(ctx.businessId),
  ]);
  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Trial Balance &amp; Bank Reconciliation</h1>
        <p className="text-sm text-[#4A281C]/70">
          Accrual-basis ledger Trial Balance derived strictly from posted double-entry lines.
        </p>
      </div>

      <section className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#4A281C]/10 px-5 py-3">
          <h2 className="font-semibold text-[#4A281C]">Trial Balance</h2>
          <Badge className={trialBalance.isBalanced ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}>
            {trialBalance.isBalanced ? "Balanced" : "Out of Balance"}
          </Badge>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FFF4E3]/50 text-xs uppercase text-[#4A281C]/70">
            <tr>
              <th className="px-4 py-2.5">Code</th>
              <th className="px-4 py-2.5">Account</th>
              <th className="px-4 py-2.5 text-right">Debit (₹)</th>
              <th className="px-4 py-2.5 text-right">Credit (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {trialBalance.lines.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#4A281C]/60">
                  No posted ledger activity yet.
                </td>
              </tr>
            ) : (
              trialBalance.lines.map((l) => (
                <tr key={l.accountId}>
                  <td className="px-4 py-2 font-mono">{l.code}</td>
                  <td className="px-4 py-2">{l.name}</td>
                  <td className="px-4 py-2 text-right font-mono">{Number(l.debitBalance) > 0 ? formatINR(l.debitBalance) : "—"}</td>
                  <td className="px-4 py-2 text-right font-mono">{Number(l.creditBalance) > 0 ? formatINR(l.creditBalance) : "—"}</td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot className="border-t-2 border-[#4A281C]/20 bg-[#FFF4E3]/40 font-mono font-bold">
            <tr>
              <td colSpan={2} className="px-4 py-2.5">Totals</td>
              <td className="px-4 py-2.5 text-right">{formatINR(trialBalance.totalDebits)}</td>
              <td className="px-4 py-2.5 text-right">{formatINR(trialBalance.totalCredits)}</td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[#4A281C]">Bank &amp; Cash Reconciliation</h2>
        <BankReconciliationClient
          bankAccounts={bankAccounts}
          reconciliations={reconciliations}
          canPost={userHasPermission(ctx, "finance.post_journal")}
          todayIso={todayIso}
        />
      </section>
    </div>
  );
}
