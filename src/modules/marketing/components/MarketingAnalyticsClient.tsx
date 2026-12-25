"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import type { CampaignRoiRow } from "../types";

export function MarketingAnalyticsClient({ campaigns }: { campaigns: CampaignRoiRow[] }) {
  const chartData = campaigns.slice(0, 10).map((c) => ({
    name: c.campaignCode,
    spend: Number(c.spend),
    revenue: Number(c.revenue),
  }));

  return (
    <div className="space-y-6">
      <Card className="border-[#4A281C]/15">
        <CardHeader>
          <CardTitle className="text-base text-[#4A281C]">Spend vs Attributed Revenue</CardTitle>
          <CardDescription>Computed from real campaign spend and coupon redemption records.</CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-[#4A281C]/60">
              No campaign data yet. Create campaigns and record coupon redemptions to view ROI charts.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4A281C20" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                  <Legend />
                  <Bar dataKey="spend" name="Spend (₹)" fill="#C58B55" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="revenue" name="Attributed Revenue (₹)" fill="#4A281C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Campaign</th>
              <th className="px-4 py-3 text-right">Spend</th>
              <th className="px-4 py-3 text-right">Revenue</th>
              <th className="px-4 py-3 text-right">Discount</th>
              <th className="px-4 py-3 text-right">Net Return</th>
              <th className="px-4 py-3 text-right">ROI %</th>
              <th className="px-4 py-3 text-right">ROAS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {campaigns.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#4A281C]/60">
                  No campaign analytics available yet.
                </td>
              </tr>
            ) : (
              campaigns.map((c) => (
                <tr key={c.campaignId}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{c.name}</div>
                    <div className="font-mono text-xs text-[#4A281C]/55">{c.campaignCode}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(c.spend)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(c.revenue)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(c.discountGiven)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium">{formatINR(c.netReturn)}</td>
                  <td className="px-4 py-3 text-right font-mono">{c.roiPercent}%</td>
                  <td className="px-4 py-3 text-right font-mono">{c.roas}x</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
