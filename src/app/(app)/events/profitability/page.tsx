import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR, roundMoney, toDecimal } from "@/lib/decimal";
import { listEventSettlements } from "@/modules/events";

export const dynamic = "force-dynamic";

export default async function EventProfitabilityPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "events.view")) {
    return <AccessDeniedCard permission="events.view" />;
  }

  const settlements = await listEventSettlements(ctx.businessId);
  const totalRevenue = settlements.reduce((a, s) => a.plus(toDecimal(s.totalRevenue)), toDecimal(0));
  const totalExpenses = settlements.reduce((a, s) => a.plus(toDecimal(s.totalExpenses)), toDecimal(0));
  const totalNet = settlements.reduce((a, s) => a.plus(toDecimal(s.netProfit)), toDecimal(0));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/events">
            <ArrowLeft className="mr-1 h-4 w-4" /> Events
          </Link>
        </Button>
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Event Profitability</h1>
        <p className="text-sm text-[#4A281C]/70">
          Immutable settled stall P&amp;L comparing revenue, COGS, wastage loss, expenses, and payment variance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-[#4A281C]/65">Settled Revenue</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold font-mono text-[#4A281C]">
            {formatINR(roundMoney(totalRevenue))}
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Expenses</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold font-mono text-[#4A281C]">
            {formatINR(roundMoney(totalExpenses))}
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Net Profit</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold font-mono text-[#4A281C]">
            {formatINR(roundMoney(totalNet))}
          </CardContent>
        </Card>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3 text-right">Revenue</th>
              <th className="px-4 py-3 text-right">COGS</th>
              <th className="px-4 py-3 text-right">Wastage</th>
              <th className="px-4 py-3 text-right">Expenses</th>
              <th className="px-4 py-3 text-right">Gross Profit</th>
              <th className="px-4 py-3 text-right">Net Profit</th>
              <th className="px-4 py-3 text-right">Variance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {settlements.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No settled events yet. Settle an event to see locked profitability here.
                </td>
              </tr>
            ) : (
              settlements.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <Link href={`/events/${s.eventId}`} className="font-medium text-[#4A281C] hover:underline">
                      {s.eventName || s.eventCode}
                    </Link>
                    <div className="font-mono text-xs text-[#4A281C]/55">{s.eventCode}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.totalRevenue)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.totalCogs)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {formatINR(s.wastageLoss)} ({s.wastagePercent}%)
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.totalExpenses)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.grossProfit)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(s.netProfit)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.paymentVariance)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
