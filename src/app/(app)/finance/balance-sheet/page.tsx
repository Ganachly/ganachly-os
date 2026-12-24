import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { getFinancialStatements } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceBalanceSheetPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.reports") && !userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.reports" />;
  }
  const { balanceSheet } = await getFinancialStatements(ctx.businessId);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Balance Sheet</h1>
          <p className="text-sm text-[#4A281C]/70">
            Assets = Liabilities + Equity + Current Net Profit.
          </p>
        </div>
        <Badge className={balanceSheet.isBalanced ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}>
          {balanceSheet.isBalanced ? "Balanced" : `Diff ${formatINR(balanceSheet.difference)}`}
        </Badge>
      </div>
      <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm space-y-2 text-sm">
          <h2 className="font-semibold text-[#4A281C]">Assets</h2>
          <div className="flex justify-between border-t pt-2 text-base font-bold">
            <span>Total Assets</span>
            <span className="font-mono">{formatINR(balanceSheet.assets)}</span>
          </div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm space-y-2 text-sm">
          <h2 className="font-semibold text-[#4A281C]">Liabilities &amp; Equity</h2>
          <div className="flex justify-between"><span>Liabilities</span><span className="font-mono">{formatINR(balanceSheet.liabilities)}</span></div>
          <div className="flex justify-between"><span>Owner&apos;s Equity</span><span className="font-mono">{formatINR(balanceSheet.equityBeforeProfit)}</span></div>
          <div className="flex justify-between"><span>Current Net Profit</span><span className="font-mono">{formatINR(balanceSheet.currentNetProfit)}</span></div>
          <div className="flex justify-between border-t pt-2 text-base font-bold">
            <span>Total L + E</span>
            <span className="font-mono">{formatINR(balanceSheet.liabilitiesAndEquity)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
