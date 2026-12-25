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

interface BarPoint {
  name: string;
  value: number;
}

export function ReportBarChart({
  title,
  data,
  valuePrefix = "₹",
  color = "#4A281C",
}: {
  title: string;
  data: BarPoint[];
  valuePrefix?: string;
  color?: string;
}) {
  return (
    <Card className="border-[#4A281C]/15">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-[#4A281C]">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-[#4A281C]/55">
            No records in selected date range.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#4A281C20" />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip
                  formatter={(v: number) =>
                    valuePrefix === "₹" ? formatINR(v) : `${v}`
                  }
                />
                <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
