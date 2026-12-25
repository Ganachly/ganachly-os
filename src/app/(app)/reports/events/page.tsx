import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import {
  ReportToolbar,
  getEventsReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function EventsReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "events.view")) return <AccessDeniedCard permission="events.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getEventsReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Events Profitability Report</h1>
      <ReportToolbar reportKind="events" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Settled Events</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.settledCount}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Revenue</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalRevenue)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Expenses</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalExpenses)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Net Profit</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalNetProfit)}</CardContent></Card>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Event</th><th className="px-4 py-2.5 text-right">Revenue</th><th className="px-4 py-2.5 text-right">COGS</th><th className="px-4 py-2.5 text-right">Wastage %</th><th className="px-4 py-2.5 text-right">Expenses</th><th className="px-4 py-2.5 text-right">Net Profit</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.events.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#4A281C]/60">No settled events in this range.</td></tr>
            ) : (
              data.events.map((e) => (
                <tr key={e.eventId}>
                  <td className="px-4 py-2.5"><div className="font-medium text-[#4A281C]">{e.eventName}</div><div className="font-mono text-xs text-[#4A281C]/55">{e.eventCode}</div></td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(e.revenue)}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(e.cogs)}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{e.wastagePercent}%</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(e.expenses)}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold">{formatINR(e.netProfit)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
