import Link from "next/link";
import { BookOpen, Receipt, Scale, TrendingUp } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Button } from "@/components/ui/button";
import { getFinancialStatements } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinancePage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const { trialBalance, profitLoss, balanceSheet, cashFlow } =
    await getFinancialStatements(ctx.businessId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Finance & Accounting</h1>
          <p className="text-sm text-[#4A281C]/70">
            Double-entry general ledger (Total Debits = Total Credits) in INR.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/finance/accounts"><BookOpen className="mr-1.5 h-4 w-4" /> Chart of Accounts</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/finance/expenses"><Receipt className="mr-1.5 h-4 w-4" /> Expenses</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/finance/profit-loss"><TrendingUp className="mr-1.5 h-4 w-4" /> P&amp;L</Link>
          </Button>
          <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Link href="/finance/journals"><Scale className="mr-1.5 h-4 w-4" /> Post Journal</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Revenue (Ledger)</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(profitLoss.revenue)}</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Operating Expenses</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(profitLoss.operatingExpenses)}</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Net Profit / (Loss)</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(profitLoss.netProfit)}</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Cash &amp; Bank Net</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(cashFlow.closingCashAndBank)}</div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#4A281C]/15 bg-[#FFF4E3]/60 p-5">
          <div className="text-xs font-semibold uppercase text-[#4A281C]/65">Trial Balance Status</div>
          <div className="mt-1 font-mono text-lg font-bold text-[#4A281C]">
            Dr {formatINR(trialBalance.totalDebits)} · Cr {formatINR(trialBalance.totalCredits)}
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            {trialBalance.isBalanced ? "Balanced ✓" : "Out of balance — inspect journals"}
          </div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-[#FFF4E3]/60 p-5">
          <div className="text-xs font-semibold uppercase text-[#4A281C]/65">Balance Sheet Check</div>
          <div className="mt-1 font-mono text-lg font-bold text-[#4A281C]">
            A {formatINR(balanceSheet.assets)} · L+E {formatINR(balanceSheet.liabilitiesAndEquity)}
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            {balanceSheet.isBalanced ? "Balanced ✓" : `Diff: ${formatINR(balanceSheet.difference)}`}
          </div>
        </div>
      </div>
    </div>
  );
}
