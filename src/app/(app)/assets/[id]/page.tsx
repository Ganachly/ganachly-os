import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getAssetDetail } from "@/modules/assets";

export const dynamic = "force-dynamic";

export default async function AssetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "assets.view")) {
    return <AccessDeniedCard permission="assets.view" />;
  }

  const { id } = await params;
  const asset = await getAssetDetail(ctx.businessId, id);
  if (!asset) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/assets">
            <ArrowLeft className="mr-1 h-4 w-4" /> Assets
          </Link>
        </Button>
      </div>

      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">{asset.name}</h1>
          <Badge className="bg-emerald-100 text-emerald-800">
            {asset.status.replace(/_/g, " ")}
          </Badge>
        </div>
        <p className="text-sm text-[#4A281C]/70">
          <span className="font-mono">{asset.assetCode}</span> ·{" "}
          <span className="capitalize">{asset.assetCategory.replace(/_/g, " ")}</span>
          {asset.brandModel ? ` · ${asset.brandModel}` : ""}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Purchase Price</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{formatINR(asset.purchasePrice)}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Accum. Depreciation</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{formatINR(asset.accumulatedDepreciation)}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Current Book Value</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{formatINR(asset.currentBookValue)}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Warranty / Next Service</CardTitle></CardHeader>
          <CardContent className="text-xs space-y-1">
            <div>Warranty: {asset.warrantyExpiryDate || "—"}</div>
            <div>Service: {asset.nextMaintenanceDate || "—"}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#4A281C]">Maintenance History</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2">Date</th>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2 text-right">Cost</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {asset.maintenance.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-[#4A281C]/60">No service logs yet.</td></tr>
                ) : (
                  asset.maintenance.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-2 font-mono text-xs">{m.scheduledDate}</td>
                      <td className="px-4 py-2 capitalize">{m.maintenanceType.replace(/_/g, " ")}</td>
                      <td className="px-4 py-2 text-right font-mono">{formatINR(m.cost)}</td>
                      <td className="px-4 py-2 capitalize">{m.status.replace(/_/g, " ")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[#4A281C]">Depreciation Ledger</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2">Period</th>
                  <th className="px-4 py-2 text-right">Depreciation</th>
                  <th className="px-4 py-2 text-right">Closing BV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {asset.depreciationEntries.length === 0 ? (
                  <tr><td colSpan={3} className="px-4 py-6 text-center text-[#4A281C]/60">No depreciation posted yet.</td></tr>
                ) : (
                  asset.depreciationEntries.map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-2 font-mono text-xs">
                        {d.periodYear}-{String(d.periodMonth).padStart(2, "0")} ({d.financialYear})
                      </td>
                      <td className="px-4 py-2 text-right font-mono">{formatINR(d.depreciationAmount)}</td>
                      <td className="px-4 py-2 text-right font-mono">{formatINR(d.closingBookValue)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
