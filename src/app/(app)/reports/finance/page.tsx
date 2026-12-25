import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import {
  ReportBarChart,
  ReportToolbar,
  getFinanceReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function FinanceReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "finance.view")) return <AccessDeniedCard permission="finance.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getFinanceReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Finance Summary Report</h1>
      <ReportToolbar reportKind="finance" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Expenses</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalExpenses)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Receivables</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.receivables)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Payables</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.payables)}</CardContent></Card>
      </div>
      <ReportBarChart title="Expenses by Category" data={data.expenseByCategory.map((e) => ({ name: e.category, value: Number(e.amount) }))} color="#C58B55" />
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Expense No</th><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5">Category</th><th className="px-4 py-2.5">Vendor</th><th className="px-4 py-2.5 text-right">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.recentExpenses.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[#4A281C]/60">No expenses in this range.</td></tr>
            ) : (
              data.recentExpenses.map((e) => (
                <tr key={e.expenseNumber}>
                  <td className="px-4 py-2.5 font-mono text-xs">{e.expenseNumber}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{e.expenseDate}</td>
                  <td className="px-4 py-2.5">{e.category}</td>
                  <td className="px-4 py-2.5 text-xs">{e.vendorName}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(e.totalAmount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
