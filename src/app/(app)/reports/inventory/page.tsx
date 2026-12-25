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
  getInventoryReport,
  resolveReportDateRange,
} from "@/modules/reports";

export const dynamic = "force-dynamic";

export default async function InventoryReportPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "reports.view")) return <AccessDeniedCard permission="reports.view" />;
  if (!userHasPermission(ctx, "inventory.view")) return <AccessDeniedCard permission="inventory.view" />;

  const sp = await searchParams;
  const range = resolveReportDateRange(sp.from, sp.to);
  const data = await getInventoryReport(ctx.businessId, range);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="print:hidden">
        <Link href="/reports"><ArrowLeft className="mr-1 h-4 w-4" /> Reports</Link>
      </Button>
      <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Inventory Valuation Report</h1>
      <ReportToolbar reportKind="inventory" range={range} basis={data.basis} canExport={userHasPermission(ctx, "reports.export")} />
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Stock Valuation</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalValuation)}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Low Stock</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.lowStockCount}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Expiring (14d)</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{data.expiringSoonCount}</CardContent></Card>
        <Card className="border-[#4A281C]/15"><CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Wastage Cost</CardTitle></CardHeader><CardContent className="text-2xl font-bold font-mono">{formatINR(data.totalWastageCost)}</CardContent></Card>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
            <tr><th className="px-4 py-2.5">Item</th><th className="px-4 py-2.5 text-right">Qty On Hand</th><th className="px-4 py-2.5 text-right">Reorder</th><th className="px-4 py-2.5 text-right">Avg Cost</th><th className="px-4 py-2.5 text-right">Value</th><th className="px-4 py-2.5">Alert</th></tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {data.items.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#4A281C]/60">No inventory items yet.</td></tr>
            ) : (
              data.items.map((it) => (
                <tr key={it.id}>
                  <td className="px-4 py-2.5"><div className="font-medium text-[#4A281C]">{it.name}</div><div className="font-mono text-xs text-[#4A281C]/55">{it.sku}</div></td>
                  <td className="px-4 py-2.5 text-right font-mono">{it.currentQty} {it.unitCode}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{it.reorderLevel}</td>
                  <td className="px-4 py-2.5 text-right font-mono">{formatINR(it.avgUnitCost)}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-medium">{formatINR(it.stockValue)}</td>
                  <td className="px-4 py-2.5">{it.isLowStock ? <Badge variant="warning">Low</Badge> : <Badge variant="success">OK</Badge>}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
