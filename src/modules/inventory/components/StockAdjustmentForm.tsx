"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { postStockMovementAction } from "../actions";
import type { InventoryItemRow, InventoryUnitRow } from "../types";

interface Props {
  items: InventoryItemRow[];
  units: InventoryUnitRow[];
  canAdjust: boolean;
  canReceive: boolean;
  canIssue: boolean;
}

export function StockAdjustmentForm({
  items,
  units,
  canAdjust,
  canReceive,
  canIssue,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [inventoryItemId, setInventoryItemId] = useState(items[0]?.id ?? "");
  const [movementType, setMovementType] = useState<
    "opening" | "receipt" | "issue" | "adjustment_in" | "adjustment_out"
  >(canAdjust ? "adjustment_in" : canReceive ? "receipt" : "issue");
  const [quantity, setQuantity] = useState("");
  const [unitId, setUnitId] = useState(items[0]?.baseUnitId ?? units[0]?.id ?? "");
  const [unitCost, setUnitCost] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [reason, setReason] = useState("");

  const selectedItem = items.find((i) => i.id === inventoryItemId);
  const isInbound =
    movementType === "opening" ||
    movementType === "receipt" ||
    movementType === "adjustment_in";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inventoryItemId) {
      toast.error("Please select an inventory item.");
      return;
    }
    startTransition(async () => {
      const res = await postStockMovementAction({
        inventoryItemId,
        movementType,
        quantity,
        unitId: unitId || selectedItem?.baseUnitId || "",
        unitCost: isInbound ? unitCost : "",
        batchNumber,
        expiryDate: expiryDate || "",
        reason,
        idempotencyKey: `adj_${inventoryItemId}_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        `Ledger entry posted. New balance: ${Number(res.data.balanceAfter)} ${selectedItem?.baseUnitCode ?? ""}`
      );
      setQuantity("");
      setBatchNumber("");
      setReason("");
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-4 rounded-xl border border-[#4A281C]/15 bg-white p-6 shadow-sm"
    >
      <div>
        <h2 className="text-base font-semibold text-[#4A281C]">Post Immutable Stock Movement</h2>
        <p className="text-xs text-[#4A281C]/65">
          All outbound movements follow FEFO (earliest expiry first) and respect the negative stock guardrail.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Inventory Item *</Label>
          <select
            value={inventoryItemId}
            onChange={(e) => {
              const id = e.target.value;
              setInventoryItemId(id);
              const found = items.find((i) => i.id === id);
              if (found) setUnitId(found.baseUnitId);
            }}
            className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            {items.length === 0 ? (
              <option value="">No items created yet</option>
            ) : (
              items.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.name} ({it.sku}) — {Number(it.currentQty)} {it.baseUnitCode}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="space-y-1">
          <Label>Movement Type *</Label>
          <select
            value={movementType}
            onChange={(e) =>
              setMovementType(
                e.target.value as
                  | "opening"
                  | "receipt"
                  | "issue"
                  | "adjustment_in"
                  | "adjustment_out"
              )
            }
            className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            {canReceive && <option value="opening">Opening Stock (+)</option>}
            {canReceive && <option value="receipt">Direct Receipt (+)</option>}
            {canIssue && <option value="issue">Stock Issue (- FEFO)</option>}
            {canAdjust && <option value="adjustment_in">Stock Count Surplus / Adj In (+)</option>}
            {canAdjust && <option value="adjustment_out">Stock Count Shortage / Adj Out (- FEFO)</option>}
          </select>
        </div>

        <div className="space-y-1">
          <Label>Quantity *</Label>
          <Input type="number" step="0.001" required value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0.00" />
        </div>

        <div className="space-y-1">
          <Label>Unit</Label>
          <select
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.code})
              </option>
            ))}
          </select>
        </div>

        {isInbound && (
          <>
            <div className="space-y-1">
              <Label>Unit Cost (₹ / {selectedItem?.baseUnitCode ?? "unit"})</Label>
              <Input type="number" step="0.0001" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} placeholder="Weighted avg if blank" />
            </div>
            <div className="space-y-1">
              <Label>Batch Number (optional)</Label>
              <Input value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="Auto-generated if blank" />
            </div>
            <div className="space-y-1">
              <Label>Expiry Date (optional)</Label>
              <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
          </>
        )}

        <div className="sm:col-span-2 space-y-1">
          <Label>Audit Reason *</Label>
          <Input required minLength={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Monthly stock count reconciliation, opening balance" />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending || items.length === 0}
        className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]"
      >
        {isPending ? "Posting to Ledger..." : "Post Stock Movement"}
      </Button>
    </form>
  );
}
