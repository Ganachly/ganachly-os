import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getFinancialStatements } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceCashFlowPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.reports") && !userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.reports" />;
  }
  const { cashFlow } = await getFinancialStatements(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Cash Flow Summary</h1>
        <p className="text-sm text-[#4A281C]/70">
          Direct cash, bank &amp; UPI clearing inflows and outflows from the general ledger.
        </p>
      </div>
      <div className="max-w-xl rounded-xl border border-[#4A281C]/15 bg-white p-6 shadow-sm space-y-3 text-sm">
        <div className="flex justify-between"><span>Cash &amp; Bank Inflows (Debits)</span><span className="font-mono font-semibold text-emerald-700">+{formatINR(cashFlow.cashInflows)}</span></div>
        <div className="flex justify-between"><span>Cash &amp; Bank Outflows (Credits)</span><span className="font-mono font-semibold text-rose-700">-{formatINR(cashFlow.cashOutflows)}</span></div>
        <div className="flex justify-between border-t-2 border-[#4A281C]/20 pt-3 text-base font-bold text-[#4A281C]">
          <span>Net Cash &amp; Bank Movement</span>
          <span className="font-mono">{formatINR(cashFlow.closingCashAndBank)}</span>
        </div>
      </div>
    </div>
  );
}
