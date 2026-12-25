"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { postAssetDepreciationAction } from "../actions";
import type { AssetDepreciationRow, AssetRow } from "../types";

interface Props {
  assets: AssetRow[];
  entries: AssetDepreciationRow[];
  defaultDate: string;
  canPost: boolean;
}

export function DepreciationClient({ assets, entries, defaultDate, canPost }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const eligibleAssets = assets.filter(
    (a) => a.status === "active" && a.depreciationMethod !== "none"
  );

  const [y, m] = defaultDate.split("-").map(Number);
  const [assetId, setAssetId] = useState(eligibleAssets[0]?.id ?? "");
  const [periodYear, setPeriodYear] = useState(String(y || 2026));
  const [periodMonth, setPeriodMonth] = useState(String(m || 1));

  function handlePost(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await postAssetDepreciationAction({
        assetId,
        periodYear: Number(periodYear),
        periodMonth: Number(periodMonth),
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        `Posted ${formatINR(res.data.depreciationAmount)} · Closing book value: ${formatINR(res.data.closingBookValue)}`
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canPost && eligibleAssets.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Post Monthly Depreciation</CardTitle>
            <CardDescription>
              Uses Straight-Line (SLM) or WDV rules atomically, stops at salvage value floor, and prevents duplicate monthly entries.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePost} className="grid gap-3 sm:grid-cols-4 sm:items-end">
              <div className="space-y-1 sm:col-span-2">
                <Label>Asset</Label>
                <select
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {eligibleAssets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.depreciationMethod === "straight_line" ? "SLM" : "WDV"} · BV {formatINR(a.currentBookValue)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label>Month</Label>
                  <Input type="number" min="1" max="12" value={periodMonth} onChange={(e) => setPeriodMonth(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Year</Label>
                  <Input type="number" min="2020" max="2100" value={periodYear} onChange={(e) => setPeriodYear(e.target.value)} />
                </div>
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Posting..." : "Post Entry"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Period / FY</th>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3 text-right">Opening BV</th>
              <th className="px-4 py-3 text-right">Depreciation</th>
              <th className="px-4 py-3 text-right">Closing BV</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No depreciation entries posted yet.
                </td>
              </tr>
            ) : (
              entries.map((d) => (
                <tr key={d.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs font-medium">
                      {d.periodYear}-{String(d.periodMonth).padStart(2, "0")}
                    </div>
                    <div className="text-[11px] text-[#4A281C]/55">{d.financialYear}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">
                    {d.assetName} <span className="font-mono text-xs text-[#4A281C]/55">({d.assetCode})</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="uppercase text-[10px]">
                      {d.method === "straight_line" ? "SLM" : "WDV"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(d.openingBookValue)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium">{formatINR(d.depreciationAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(d.closingBookValue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
