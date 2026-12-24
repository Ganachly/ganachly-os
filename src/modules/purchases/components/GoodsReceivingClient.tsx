"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { receivePurchaseGoodsAction } from "../actions";
import type { GoodsReceiptRow, PurchaseOrderRow, SupplierRow } from "../types";

interface ItemOpt {
  id: string;
  name: string;
  baseUnitId: string;
  baseUnitCode: string;
}

interface Props {
  grns: GoodsReceiptRow[];
  suppliers: SupplierRow[];
  orders: PurchaseOrderRow[];
  items: ItemOpt[];
  canReceive: boolean;
  todayIso: string;
}

export function GoodsReceivingClient({
  grns,
  suppliers,
  orders,
  items,
  canReceive,
  todayIso,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [poId, setPoId] = useState("");
  const [receivedDate, setReceivedDate] = useState(todayIso);
  const [challanNumber, setChallanNumber] = useState("");
  const [invItemId, setInvItemId] = useState(items[0]?.id ?? "");
  const [qty, setQty] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  function handleReceive(e: React.FormEvent) {
    e.preventDefault();
    const item = items.find((i) => i.id === invItemId);
    if (!item) return;
    const po = orders.find((o) => o.id === poId);
    const poLine = po?.items.find((li) => li.inventoryItemId === invItemId);

    startTransition(async () => {
      const res = await receivePurchaseGoodsAction({
        supplierId,
        purchaseOrderId: poId || "",
        receivedDate,
        challanNumber,
        qcStatus: "passed",
        idempotencyKey: `grn_${supplierId}_${invItemId}_${Date.now()}`,
        items: [
          {
            purchaseOrderItemId: poLine?.id ?? "",
            inventoryItemId: invItemId,
            unitId: item.baseUnitId,
            receivedQty: qty,
            acceptedQty: qty,
            unitCost: unitCost || "0",
            batchNumber,
            expiryDate: expiryDate || "",
          },
        ],
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`GRN ${res.data.grnNumber} posted — stock updated via FEFO ledger.`);
      setQty("");
      setBatchNumber("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canReceive && suppliers.length > 0 && items.length > 0 && (
        <form onSubmit={handleReceive} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-4 sm:items-end">
          <div className="space-y-1">
            <Label className="text-xs">Supplier *</Label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Linked PO (optional)</Label>
            <select value={poId} onChange={(e) => setPoId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              <option value="">Direct GRN (no PO)</option>
              {orders.filter((o) => !["received", "cancelled"].includes(o.status)).map((o) => (
                <option key={o.id} value={o.id}>{o.poNumber} — {o.supplierName}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Received Date</Label>
            <Input type="date" required value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Challan #</Label>
            <Input value={challanNumber} onChange={(e) => setChallanNumber(e.target.value)} placeholder="DC-102" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Inventory Item *</Label>
            <select value={invItemId} onChange={(e) => setInvItemId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              {items.map((i) => (
                <option key={i.id} value={i.id}>{i.name} ({i.baseUnitCode})</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Accepted Qty *</Label>
            <Input type="number" step="0.01" required value={qty} onChange={(e) => setQty(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Unit Cost (₹) *</Label>
            <Input type="number" step="0.0001" required value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Expiry Date</Label>
            <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
          </div>
          <div className="sm:col-span-3 space-y-1">
            <Label className="text-xs">Batch Number (optional)</Label>
            <Input value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} placeholder="Auto-generated if blank" />
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            {isPending ? "Posting GRN..." : "Post GRN to Stock"}
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">GRN # / Date</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">PO Ref</th>
              <th className="px-4 py-3">Challan</th>
              <th className="px-4 py-3 text-right">Lines</th>
              <th className="px-4 py-3">QC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {grns.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No goods receipts recorded yet.
                </td>
              </tr>
            ) : (
              grns.map((g) => (
                <tr key={g.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-medium text-[#4A281C]">{g.grnNumber}</div>
                    <div className="text-xs text-[#4A281C]/60">{g.receivedDate}</div>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">{g.supplierName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{g.poNumber ?? "Direct"}</td>
                  <td className="px-4 py-3 text-xs">{g.challanNumber || "—"}</td>
                  <td className="px-4 py-3 text-right font-mono">{g.itemCount}</td>
                  <td className="px-4 py-3">
                    <Badge className="bg-emerald-100 text-emerald-800 capitalize">{g.qcStatus}</Badge>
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
