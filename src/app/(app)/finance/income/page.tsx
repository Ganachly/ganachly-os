import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listJournalEntries } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceIncomePage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const journals = await listJournalEntries(ctx.businessId, 100);
  const incomeEntries = journals.filter((j) =>
    ["sale", "payment", "opening"].includes(j.sourceType)
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Income Register</h1>
        <p className="text-sm text-[#4A281C]/70">
          Revenue and inflow entries recorded through the double-entry ledger.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Entry # / Date</th>
              <th className="px-4 py-3">Narration</th>
              <th className="px-4 py-3 text-right">Amount (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {incomeEntries.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No ledger income entries posted yet.
                </td>
              </tr>
            ) : (
              incomeEntries.map((j) => (
                <tr key={j.id}>
                  <td className="px-4 py-3 font-mono text-xs">{j.entryNumber} · {j.entryDate}</td>
                  <td className="px-4 py-3">{j.narration}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(j.totalDebit)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
