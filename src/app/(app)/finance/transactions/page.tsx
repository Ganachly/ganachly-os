import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { listJournalEntries } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceTransactionsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const journals = await listJournalEntries(ctx.businessId, 150);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Ledger Transactions</h1>
        <p className="text-sm text-[#4A281C]/70">
          Complete chronological general ledger feed across sales, purchases, expenses, and reversals.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Date / Entry #</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Narration</th>
              <th className="px-4 py-3 text-right">Debit</th>
              <th className="px-4 py-3 text-right">Credit</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {journals.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No posted transactions yet.
                </td>
              </tr>
            ) : (
              journals.map((j) => (
                <tr key={j.id}>
                  <td className="px-4 py-3 font-mono text-xs">{j.entryDate} · {j.entryNumber}</td>
                  <td className="px-4 py-3 capitalize text-xs">{j.sourceType.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3">{j.narration}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(j.totalDebit)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(j.totalCredit)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">{j.status}</Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
