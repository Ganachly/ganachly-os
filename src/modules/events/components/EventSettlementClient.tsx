"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { settleEventAction } from "../actions";
import type { EventDetailData, EventRow } from "../types";

interface Props {
  openEvents: EventRow[];
  selectedEvent: EventDetailData | null;
  canSettle: boolean;
}

export function EventSettlementClient({
  openEvents,
  selectedEvent,
  canSettle,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [counts, setCounts] = useState<
    Record<string, { soldQty: string; returnedQty: string; wastedQty: string }>
  >(() => {
    const init: Record<string, { soldQty: string; returnedQty: string; wastedQty: string }> = {};
    for (const tr of selectedEvent?.transfers ?? []) {
      init[tr.id] = {
        soldQty: tr.soldQty,
        returnedQty: tr.returnedQty,
        wastedQty: tr.wastedQty,
      };
    }
    return init;
  });

  const [actualCash, setActualCash] = useState("0");
  const [actualUpi, setActualUpi] = useState("0");
  const [notes, setNotes] = useState("");

  function updateCount(
    transferId: string,
    field: "soldQty" | "returnedQty" | "wastedQty",
    value: string
  ) {
    setCounts((prev) => ({
      ...prev,
      [transferId]: {
        soldQty: prev[transferId]?.soldQty ?? "0",
        returnedQty: prev[transferId]?.returnedQty ?? "0",
        wastedQty: prev[transferId]?.wastedQty ?? "0",
        [field]: value,
      },
    }));
  }

  function handleSettle(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEvent) return;
    startTransition(async () => {
      const transfers = selectedEvent.transfers.map((tr) => ({
        transferId: tr.id,
        soldQty: counts[tr.id]?.soldQty ?? "0",
        returnedQty: counts[tr.id]?.returnedQty ?? "0",
        wastedQty: counts[tr.id]?.wastedQty ?? "0",
      }));

      const res = await settleEventAction({
        eventId: selectedEvent.id,
        actualCashCounted: actualCash || "0",
        actualUpiReceived: actualUpi || "0",
        notes,
        transfers,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        `Event settled. Net profit: ${formatINR(res.data.netProfit)} · Wastage: ${res.data.wastagePercent}%`
      );
      router.push(`/events/${selectedEvent.id}`);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Card className="border-[#4A281C]/15">
        <CardHeader>
          <CardTitle className="text-base text-[#4A281C]">Select Event to Settle</CardTitle>
          <CardDescription>
            Settlement is immutable and returns unsold stock back into main inventory atomically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {openEvents.length === 0 ? (
            <p className="text-sm text-[#4A281C]/65">
              No unsettled active events available right now.
            </p>
          ) : (
            <select
              value={selectedEvent?.id ?? ""}
              onChange={(e) => {
                if (e.target.value) router.push(`/events/settlement?eventId=${e.target.value}`);
              }}
              className="w-full max-w-md rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Choose an event...</option>
              {openEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.eventCode} — {ev.name} ({ev.startDate})
                </option>
              ))}
            </select>
          )}
        </CardContent>
      </Card>

      {selectedEvent && (
        <form onSubmit={handleSettle} className="space-y-6">
          <Card className="border-[#4A281C]/15">
            <CardHeader>
              <CardTitle className="text-base text-[#4A281C]">
                Reconcile Transferred Stock — {selectedEvent.name}
              </CardTitle>
              <CardDescription>
                For each transfer line, Sold + Returned + Wasted cannot exceed Transferred quantity. Returned items automatically post back via <code>transfer_in</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                  <tr>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2 text-right">Transferred</th>
                    <th className="px-3 py-2 text-right">Sold Qty</th>
                    <th className="px-3 py-2 text-right">Returned Qty</th>
                    <th className="px-3 py-2 text-right">Wasted Qty</th>
                    <th className="px-3 py-2 text-right">Unit Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4A281C]/10">
                  {selectedEvent.transfers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-[#4A281C]/60">
                        No stock transfers to reconcile; settlement will still lock revenue and expenses.
                      </td>
                    </tr>
                  ) : (
                    selectedEvent.transfers.map((tr) => (
                      <tr key={tr.id}>
                        <td className="px-3 py-2 font-medium text-[#4A281C]">
                          {tr.itemName} ({tr.unitCode})
                        </td>
                        <td className="px-3 py-2 text-right font-mono">{tr.transferredQty}</td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            className="ml-auto w-24 text-right font-mono"
                            value={counts[tr.id]?.soldQty ?? "0"}
                            onChange={(e) => updateCount(tr.id, "soldQty", e.target.value)}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            className="ml-auto w-24 text-right font-mono"
                            value={counts[tr.id]?.returnedQty ?? "0"}
                            onChange={(e) => updateCount(tr.id, "returnedQty", e.target.value)}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            className="ml-auto w-24 text-right font-mono"
                            value={counts[tr.id]?.wastedQty ?? "0"}
                            onChange={(e) => updateCount(tr.id, "wastedQty", e.target.value)}
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {formatINR(tr.unitCostSnapshot)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card className="border-[#4A281C]/15">
            <CardHeader>
              <CardTitle className="text-base text-[#4A281C]">Cash &amp; UPI Reconciliation</CardTitle>
              <CardDescription>
                Recorded event revenue: {formatINR(selectedEvent.totalRevenue)} · Expenses: {formatINR(selectedEvent.totalExpenses)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="actual-cash">Actual Cash Counted (₹)</Label>
                  <Input
                    id="actual-cash"
                    type="number"
                    step="0.01"
                    min="0"
                    value={actualCash}
                    onChange={(e) => setActualCash(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="actual-upi">Actual UPI Received (₹)</Label>
                  <Input
                    id="actual-upi"
                    type="number"
                    step="0.01"
                    min="0"
                    value={actualUpi}
                    onChange={(e) => setActualUpi(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="settlement-notes">Settlement Notes</Label>
                <Input
                  id="settlement-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Variance explanation, stall feedback, weather notes..."
                />
              </div>
              {canSettle && (
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]"
                  >
                    <Lock className="mr-1.5 h-4 w-4" />
                    {isPending ? "Settling..." : "Lock & Settle Event"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
