"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/decimal";
import { formatISTDateTime } from "@/lib/datetime";
import { recordWastageAction } from "../actions";
import type { ProductionBatchRow, WastageRecordRow } from "../types";

interface ItemOpt {
  id: string;
  name: string;
  sku: string;
  baseUnitId: string;
  baseUnitCode: string;
}

interface Props {
  records: WastageRecordRow[];
  items: ItemOpt[];
  batches: ProductionBatchRow[];
  canRecord: boolean;
}

export function WastageClient({ records, items, batches, canRecord }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [inventoryItemId, setInventoryItemId] = useState(items[0]?.id ?? "");
  const [productionBatchId, setProductionBatchId] = useState("");
  const [wastageType, setWastageType] = useState<WastageRecordRow["wastageType"]>("spoilage");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const selected = items.find((i) => i.id === inventoryItemId);
      const res = await recordWastageAction({
        inventoryItemId,
        productionBatchId: productionBatchId || "",
        wastageType,
        quantity,
        unitId: selected?.baseUnitId ?? "",
        reason,
        idempotencyKey: `wst_${inventoryItemId}_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Wastage recorded (Est. loss ${formatINR(res.data.estimatedLoss)}).`);
      setQuantity("");
      setReason("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canRecord && (
        <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border border-rose-200 bg-rose-50/30 p-5 shadow-sm sm:grid-cols-4 sm:items-end">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Inventory Item *</Label>
            <select
              value={inventoryItemId}
              onChange={(e) => setInventoryItemId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              {items.length === 0 ? (
                <option value="">No inventory items yet</option>
              ) : (
                items.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.name} ({it.sku}) — {it.baseUnitCode}
                  </option>
                ))
              )}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Type</Label>
            <select
              value={wastageType}
              onChange={(e) => setWastageType(e.target.value as WastageRecordRow["wastageType"])}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              <option value="spoilage">Spoilage</option>
              <option value="expiry">Expiry Write-off</option>
              <option value="burnt">Burnt / Overbaked</option>
              <option value="damaged">Damaged</option>
              <option value="quality_reject">Quality Reject</option>
              <option value="handling_loss">Handling Loss</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Qty *</Label>
            <Input type="number" step="0.001" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className="bg-white" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Production Batch (opt)</Label>
            <select
              value={productionBatchId}
              onChange={(e) => setProductionBatchId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              <option value="">General / Storage</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.batchNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Reason *</Label>
            <Input required minLength={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe what happened..." className="bg-white" />
          </div>
          <Button type="submit" disabled={isPending || items.length === 0} className="bg-rose-700 text-white hover:bg-rose-800">
            Log Wastage (FEFO)
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Date (IST)</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">Est. Loss</th>
              <th className="px-4 py-3">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {records.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No wastage records logged.
                </td>
              </tr>
            ) : (
              records.map((w) => (
                <tr key={w.id}>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/70">{formatISTDateTime(w.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{w.itemName}</div>
                    {w.batchNumber && <div className="text-xs text-[#4A281C]/60">Batch {w.batchNumber}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize border-rose-200 text-rose-800">
                      {w.wastageType.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {Number(w.quantity)} {w.unitCode}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-rose-800">
                    {formatINR(w.estimatedLoss)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">{w.reason}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
