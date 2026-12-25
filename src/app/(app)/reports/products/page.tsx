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
  getProductsReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function ProductsReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "orders.view")) return <AccessDeniedCard permission="orders.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getProductsReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Products Profitability Report</h1>
      <ReportToolbar reportKind="products" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Units Sold</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.totalUnitsSold}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Revenue</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalRevenue)}</CardContent></Card>
      </div>
      <ReportBarChart title="Top Products by Revenue" data={data.products.slice(0, 8).map((p) => ({ name: p.sku, value: Number(p.revenue) }))} />
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Product</th><th className="px-4 py-2.5 text-right">Qty Sold</th><th className="px-4 py-2.5 text-right">Revenue</th><th className="px-4 py-2.5 text-right">Unit Cost</th><th className="px-4 py-2.5 text-right">Gross Profit</th><th className="px-4 py-2.5 text-right">Margin %</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.products.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#4A281C]/60">No products recorded yet.</td></tr>
            ) : (
              data.products.map((p) => (
                <tr key={p.productId}>
                  <td className="px-4 py-2.5"><div className="font-medium text-[#4A281C]">{p.name}</div><div className="font-mono text-xs text-[#4A281C]/55">{p.sku}</div></td>
                  <td className="px-4 py-2.5 text-right font-mono">{p.qtySold}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(p.revenue)}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(p.unitCost)}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-medium">{formatINR(p.grossProfit)}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{p.marginPercent}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
