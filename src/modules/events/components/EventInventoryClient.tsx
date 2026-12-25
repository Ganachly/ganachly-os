"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { transferEventStockAction } from "../actions";
import type { EventRow, EventTransferRow } from "../types";

interface InventoryOption {
  id: string;
  name: string;
  unitCode: string;
  availableQty: string;
}

interface Props {
  events: EventRow[];
  inventoryItems: InventoryOption[];
  transfers: EventTransferRow[];
  canTransfer: boolean;
}

export function EventInventoryClient({
  events,
  inventoryItems,
  transfers,
  canTransfer,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const openEvents = events.filter((e) => e.status !== "settled" && e.status !== "cancelled");

  const [eventId, setEventId] = useState(openEvents[0]?.id ?? "");
  const [inventoryItemId, setInventoryItemId] = useState(inventoryItems[0]?.id ?? "");
  const [quantity, setQuantity] = useState("");
  const [sellingPrice, setSellingPrice] = useState("0");

  function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await transferEventStockAction({
        eventId,
        inventoryItemId,
        quantity,
        sellingPrice: sellingPrice || "0",
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Stock transferred to event stall.");
      setQuantity("");
      setSellingPrice("0");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canTransfer && openEvents.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Quick Stall Stock Transfer</CardTitle>
            <CardDescription>
              Moves stock out of main inventory into an active event stall without recording revenue.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleTransfer} className="grid gap-3 sm:grid-cols-5 sm:items-end">
              <div className="space-y-1">
                <Label>Event</Label>
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {openEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.eventCode} — {ev.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Inventory Item</Label>
                <select
                  value={inventoryItemId}
                  onChange={(e) => setInventoryItemId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {inventoryItems.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.name} ({it.availableQty} {it.unitCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Quantity *</Label>
                <Input type="number" step="0.01" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Selling Price (₹)</Label>
                <Input type="number" step="0.01" min="0" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} />
              </div>
              <Button
                type="submit"
                disabled={isPending || !eventId || !inventoryItemId}
                className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]"
              >
                <ArrowRightLeft className="mr-1.5 h-4 w-4" />
                {isPending ? "Moving..." : "Transfer"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Event</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3 text-right">Transferred</th>
              <th className="px-4 py-3 text-right">Sold</th>
              <th className="px-4 py-3 text-right">Returned</th>
              <th className="px-4 py-3 text-right">Wasted</th>
              <th className="px-4 py-3 text-right">Closing</th>
              <th className="px-4 py-3 text-right">Unit Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {transfers.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No event stock transfers recorded yet.
                </td>
              </tr>
            ) : (
              transfers.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3">
                    <Link href={`/events/${t.eventId}`} className="font-medium text-[#4A281C] hover:underline">
                      {t.eventName || t.eventCode}
                    </Link>
                    <div className="font-mono text-xs text-[#4A281C]/55">{t.eventCode}</div>
                  </td>
                  <td className="px-4 py-3">
                    {t.itemName} <span className="text-xs text-[#4A281C]/55">({t.unitCode})</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{t.transferredQty}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.soldQty}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.returnedQty}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.wastedQty}</td>
                  <td className="px-4 py-3 text-right font-mono">{t.closingQty}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(t.unitCostSnapshot)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
