import Link from "next/link";
import { Plus, Package, Calculator, TrendingUp } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listEvents } from "@/modules/events";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "events.view")) {
    return <AccessDeniedCard permission="events.view" />;
  }

  const events = await listEvents(ctx.businessId);
  const canManage = userHasPermission(ctx, "events.manage");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Events &amp; Stalls</h1>
          <p className="text-sm text-[#4A281C]/70">
            Manage exhibitions, food festivals, stall stock transfers, sales, and post-event settlements.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/events/inventory">
              <Package className="mr-1.5 h-4 w-4" /> Stock Transfers
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/events/settlement">
              <Calculator className="mr-1.5 h-4 w-4" /> Settlement
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/events/profitability">
              <TrendingUp className="mr-1.5 h-4 w-4" /> Profitability
            </Link>
          </Button>
          {canManage && (
            <Button asChild size="sm" className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
              <Link href="/events/new">
                <Plus className="mr-1.5 h-4 w-4" /> New Event
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Event / Code</th>
              <th className="px-4 py-3">Venue / Stall</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Revenue</th>
              <th className="px-4 py-3 text-right">Expenses</th>
              <th className="px-4 py-3 text-right">Net Profit</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {events.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No events or exhibition stalls registered yet.
                </td>
              </tr>
            ) : (
              events.map((ev) => (
                <tr key={ev.id}>
                  <td className="px-4 py-3">
                    <Link href={`/events/${ev.id}`} className="font-medium text-[#4A281C] hover:underline">
                      {ev.name}
                    </Link>
                    <div className="font-mono text-xs text-[#4A281C]/55">{ev.eventCode}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    <div>{ev.venue || "—"}</div>
                    {ev.stallNumber && <div className="text-[#4A281C]/55">Stall {ev.stallNumber}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75 whitespace-nowrap">
                    {ev.startDate} → {ev.endDate}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        ev.status === "settled"
                          ? "bg-emerald-100 text-emerald-800"
                          : ev.status === "cancelled"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-amber-100 text-amber-900"
                      }
                    >
                      {ev.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(ev.totalRevenue)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(ev.totalExpenses)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium">
                    {ev.netProfit !== null ? formatINR(ev.netProfit) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/events/${ev.id}`}>Open</Link>
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
