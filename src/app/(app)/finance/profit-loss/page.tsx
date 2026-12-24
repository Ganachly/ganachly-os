import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getFinancialStatements } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceProfitLossPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.reports") && !userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.reports" />;
  }
  const { profitLoss } = await getFinancialStatements(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Profit &amp; Loss Statement</h1>
        <p className="text-sm text-[#4A281C]/70">
          Accrual-basis income statement calculated strictly from posted general ledger journals.
        </p>
      </div>
      <div className="max-w-2xl rounded-xl border border-[#4A281C]/15 bg-white p-6 shadow-sm space-y-3 text-sm">
        <div className="flex justify-between"><span>Sales Revenue</span><span className="font-mono font-semibold">{formatINR(profitLoss.revenue)}</span></div>
        <div className="flex justify-between"><span>Less: Cost of Goods Sold (COGS)</span><span className="font-mono text-rose-700">({formatINR(profitLoss.cogs)})</span></div>
        <div className="flex justify-between border-t pt-2 font-semibold text-[#4A281C]">
          <span>Gross Profit ({profitLoss.grossMarginPercent}%)</span>
          <span className="font-mono">{formatINR(profitLoss.grossProfit)}</span>
        </div>
        <div className="flex justify-between"><span>Add: Other Income</span><span className="font-mono">{formatINR(profitLoss.otherIncome)}</span></div>
        <div className="flex justify-between"><span>Less: Operating Expenses</span><span className="font-mono text-rose-700">({formatINR(profitLoss.operatingExpenses)})</span></div>
        {profitLoss.expenseBreakdown.length > 0 && (
          <div className="space-y-1 rounded-lg bg-[#FFF4E3]/40 p-3 text-xs">
            {profitLoss.expenseBreakdown.map((e) => (
              <div key={e.code} className="flex justify-between text-[#4A281C]/80">
                <span>{e.code} · {e.name}</span>
                <span className="font-mono">{formatINR(e.amount)}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex justify-between border-t-2 border-[#4A281C]/20 pt-3 text-base font-bold text-[#4A281C]">
          <span>Net Profit / (Loss) ({profitLoss.netMarginPercent}%)</span>
          <span className="font-mono">{formatINR(profitLoss.netProfit)}</span>
        </div>
      </div>
    </div>
  );
}
