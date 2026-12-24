"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/decimal";
import { createPurchaseOrderAction } from "../actions";
import type { PurchaseOrderRow, SupplierRow } from "../types";

interface ItemOpt {
  id: string;
  name: string;
  sku: string;
  baseUnitId: string;
  baseUnitCode: string;
  gstRatePercent: string;
}

interface Props {
  orders: PurchaseOrderRow[];
  suppliers: SupplierRow[];
  items: ItemOpt[];
  canCreate: boolean;
}

export function PurchaseOrdersClient({ orders, suppliers, items, canCreate }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [expectedDate, setExpectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState([
    {
      inventoryItemId: items[0]?.id ?? "",
      unitId: items[0]?.baseUnitId ?? "",
      orderedQty: "1000",
      unitPrice: "0",
      gstRatePercent: items[0]?.gstRatePercent ?? "0",
    },
  ]);

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        inventoryItemId: items[0]?.id ?? "",
        unitId: items[0]?.baseUnitId ?? "",
        orderedQty: "1",
        unitPrice: "0",
        gstRatePercent: items[0]?.gstRatePercent ?? "0",
      },
    ]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createPurchaseOrderAction({
        supplierId,
        expectedDate: expectedDate || "",
        notes,
        items: lines,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`PO ${res.data.poNumber} created. Stock updates only on GRN.`);
      setNotes("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canCreate && suppliers.length > 0 && items.length > 0 && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-[#4A281C]">Create Purchase Order</h2>
            <Button type="button" variant="outline" size="sm" onClick={addLine}>
              <Plus className="mr-1 h-3.5 w-3.5" /> Add Line
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs">Supplier *</Label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (State {s.stateCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Expected Delivery</Label>
              <Input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Notes</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Delivery terms..." />
            </div>
          </div>
          <div className="space-y-2">
            {lines.map((l, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg bg-[#FFF4E3]/40 p-2.5 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-5 space-y-1">
                  <Label className="text-xs">Item</Label>
                  <select
                    value={l.inventoryItemId}
                    onChange={(e) => {
                      const found = items.find((i) => i.id === e.target.value);
                      setLines((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? {
                                ...row,
                                inventoryItemId: e.target.value,
                                unitId: found?.baseUnitId ?? row.unitId,
                                gstRatePercent: found?.gstRatePercent ?? "0",
                              }
                            : row
                        )
                      );
                    }}
                    className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
                  >
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.name} ({it.baseUnitCode})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Qty</Label>
                  <Input
                    type="number"
                    step="0.01"
                    required
                    value={l.orderedQty}
                    onChange={(e) =>
                      setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, orderedQty: e.target.value } : r)))
                    }
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Unit Price (₹)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    required
                    value={l.unitPrice}
                    onChange={(e) =>
                      setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, unitPrice: e.target.value } : r)))
                    }
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">GST %</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={l.gstRatePercent}
                    onChange={(e) =>
                      setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, gstRatePercent: e.target.value } : r)))
                    }
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={lines.length <= 1}
                    onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            {isPending ? "Creating PO..." : "Create Purchase Order"}
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">PO # / Date</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3 text-right">Taxable</th>
              <th className="px-4 py-3 text-right">GST</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No purchase orders yet. Add a supplier and inventory item to create your first PO.
                </td>
              </tr>
            ) : (
              orders.map((po) => (
                <tr key={po.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-medium text-[#4A281C]">{po.poNumber}</div>
                    <div className="text-xs text-[#4A281C]/60">{po.orderDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{po.supplierName}</div>
                    <div className="text-xs text-[#4A281C]/60">{po.items.length} line(s)</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(po.taxableAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(po.taxAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(po.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        po.status === "received"
                          ? "bg-emerald-100 text-emerald-800"
                          : po.status === "partially_received"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-800"
                      }
                    >
                      {po.status.replace(/_/g, " ")}
                    </Badge>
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
