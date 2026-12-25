import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import {
  ReportToolbar,
  getProductionReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function ProductionReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "production.view")) return <AccessDeniedCard permission="production.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getProductionReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Production Efficiency Report</h1>
      <ReportToolbar reportKind="production" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Batches</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.completedBatches} / {data.totalBatches}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Yield Efficiency</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.yieldEfficiencyPercent}%</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Rejected Qty</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.totalRejectedQty}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Wastage Cost</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalWastageCost)}</CardContent></Card>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Batch</th><th className="px-4 py-2.5">Recipe</th><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5 text-right">Planned</th><th className="px-4 py-2.5 text-right">Actual</th><th className="px-4 py-2.5">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.batches.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#4A281C]/60">No production batches in this range.</td></tr>
            ) : (
              data.batches.map((b) => (
                <tr key={b.batchNumber}>
                  <td className="px-4 py-2.5 font-mono text-xs font-medium">{b.batchNumber}</td>
                  <td className="px-4 py-2.5">{b.recipeName}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{b.batchDate}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{b.plannedYield}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{b.actualYield}</td>
                  <td className="px-4 py-2.5"><Badge variant="outline" className="capitalize">{b.status.replace(/_/g, " ")}</Badge></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
