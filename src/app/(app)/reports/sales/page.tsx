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
  getSalesReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function SalesReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "orders.view")) return <AccessDeniedCard permission="orders.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getSalesReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Sales Report</h1>
        <p className="text-sm text-[#4A281C]/70">{range.label} — clearly separates billed revenue from collected payments.</p>
      </div>
      <ReportToolbar reportKind="sales" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Orders</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.totalOrders}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Billed Revenue</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.billedRevenue)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Collections (Cash Basis)</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.collectedAmount)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Avg Order Value</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.averageOrderValue)}</CardContent></Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ReportBarChart title="Sales by Channel" data={data.byChannel.map((c) => ({ name: c.name, value: Number(c.revenue) }))} />
        <ReportBarChart title="Collections by Payment Method" data={data.byPaymentMethod.map((p) => ({ name: p.name, value: Number(p.amount) }))} color="#C58B55" />
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Date</th><th className="px-4 py-2.5 text-right">Orders</th><th className="px-4 py-2.5 text-right">Billed Revenue</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.daily.length === 0 ? (
              <tr><td colSpan={3} className="px-4 py-8 text-center text-[#4A281C]/60">No orders in this date range.</td></tr>
            ) : (
              data.daily.map((d) => (
                <tr key={d.date}>
                  <td className="px-4 py-2.5 font-mono text-xs">{d.date}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{d.orders}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(d.revenue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
