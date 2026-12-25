import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import {
  ReportToolbar,
  getCustomersReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function CustomersReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "customers.view")) return <AccessDeniedCard permission="customers.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getCustomersReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Customers &amp; LTV Report</h1>
      <ReportToolbar reportKind="customers" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Customers</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.totalCustomers}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Active in Range</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.activeCustomersInRange}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Repeat Rate</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.repeatCustomerRatePercent}%</CardContent></Card>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Customer</th><th className="px-4 py-2.5">Phone</th><th className="px-4 py-2.5 text-right">Orders</th><th className="px-4 py-2.5 text-right">LTV</th><th className="px-4 py-2.5 text-right">AOV</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.customers.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-[#4A281C]/60">No customers yet.</td></tr>
            ) : (
              data.customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2.5"><div className="font-medium text-[#4A281C]">{c.name}</div><div className="font-mono text-xs text-[#4A281C]/55">{c.code}</div></td>
                  <td className="px-4 py-2.5 text-xs">{c.phone}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{c.ordersCount}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-medium">{formatINR(c.lifetimeValue)}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(c.averageOrderValue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
