"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";

export function DashboardCharts({
  byChannel,
  byPaymentMethod,
}: {
  byChannel: { name: string; revenue: number }[];
  byPaymentMethod: { name: string; amount: number }[];
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="border-[#4A281C]/15">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-[#4A281C]">Sales by Channel</CardTitle>
        </CardHeader>
        <CardContent>
          {byChannel.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-[#4A281C]/55">
              No sales recorded in this date range yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byChannel}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4A281C20" />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Bar dataKey="revenue" fill="#4A281C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-[#4A281C]/15">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-[#4A281C]">Collections by Payment Method</CardTitle>
        </CardHeader>
        <CardContent>
          {byPaymentMethod.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-sm text-[#4A281C]/55">
              No payments collected in this date range yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byPaymentMethod}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4A281C20" />
                  <XAxis dataKey="name" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip formatter={(v: number) => formatINR(v)} />
                  <Bar dataKey="amount" fill="#C58B55" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
