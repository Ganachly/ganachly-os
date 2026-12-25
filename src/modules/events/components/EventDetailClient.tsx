"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Calculator, Package, Receipt, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/decimal";
import {
  addEventExpenseAction,
  recordEventSaleAction,
  transferEventStockAction,
} from "../actions";
import type { EventDetailData } from "../types";

interface InventoryOption {
  id: string;
  name: string;
  unitCode: string;
  availableQty: string;
}

interface Props {
  event: EventDetailData;
  inventoryItems: InventoryOption[];
  defaultDate: string;
  canManage: boolean;
  canTransfer: boolean;
  canSettle: boolean;
}

const EXPENSE_TYPES = [
  { value: "rent", label: "Stall Rent" },
  { value: "transport", label: "Transport" },
  { value: "staff", label: "Staff" },
  { value: "electricity", label: "Electricity" },
  { value: "setup", label: "Setup & Decor" },
  { value: "packaging", label: "Packaging" },
  { value: "marketing", label: "Marketing" },
  { value: "misc", label: "Miscellaneous" },
] as const;

export function EventDetailClient({
  event,
  inventoryItems,
  defaultDate,
  canManage,
  canTransfer,
  canSettle,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isLocked = event.status === "settled" || event.status === "cancelled";

  const [expOpen, setExpOpen] = useState(false);
  const [expType, setExpType] = useState<string>("rent");
  const [expDate, setExpDate] = useState(defaultDate);
  const [expVendor, setExpVendor] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expMethod, setExpMethod] = useState("upi");
  const [expDesc, setExpDesc] = useState("");

  const [trOpen, setTrOpen] = useState(false);
  const [trItemId, setTrItemId] = useState(inventoryItems[0]?.id ?? "");
  const [trQty, setTrQty] = useState("");
  const [trSellPrice, setTrSellPrice] = useState("0");

  const [saleOpen, setSaleOpen] = useState(false);
  const [saleDate, setSaleDate] = useState(defaultDate);
  const [saleLabel, setSaleLabel] = useState("");
  const [saleQty, setSaleQty] = useState("1");
  const [salePrice, setSalePrice] = useState("");
  const [saleMethod, setSaleMethod] = useState<"cash" | "upi" | "card" | "other">("upi");
  const [saleRef, setSaleRef] = useState("");

  function submitExpense() {
    startTransition(async () => {
      const res = await addEventExpenseAction({
        eventId: event.id,
        expenseType: expType,
        expenseDate: expDate,
        vendorName: expVendor,
        amount: expAmount,
        paymentMethod: expMethod,
        description: expDesc,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Event expense recorded.");
      setExpOpen(false);
      setExpVendor("");
      setExpAmount("");
      setExpDesc("");
      router.refresh();
    });
  }

  function submitTransfer() {
    startTransition(async () => {
      const res = await transferEventStockAction({
        eventId: event.id,
        inventoryItemId: trItemId,
        quantity: trQty,
        sellingPrice: trSellPrice || "0",
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(res.data.duplicate ? "Duplicate transfer ignored." : "Stock transferred to stall (not recorded as sale).");
      setTrOpen(false);
      setTrQty("");
      setTrSellPrice("0");
      router.refresh();
    });
  }

  function submitSale() {
    startTransition(async () => {
      const res = await recordEventSaleAction({
        eventId: event.id,
        saleDate,
        itemLabel: saleLabel,
        quantity: saleQty,
        unitPrice: salePrice,
        paymentMethod: saleMethod,
        referenceNumber: saleRef,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Stall sale recorded.");
      setSaleOpen(false);
      setSaleLabel("");
      setSaleQty("1");
      setSalePrice("");
      setSaleRef("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase text-[#4A281C]/65">
              Recorded Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#4A281C] font-mono">
              {formatINR(event.totalRevenue)}
            </div>
            <p className="text-xs text-[#4A281C]/60">{event.sales.length} sale entries</p>
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase text-[#4A281C]/65">
              Event Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#4A281C] font-mono">
              {formatINR(event.totalExpenses)}
            </div>
            <p className="text-xs text-[#4A281C]/60">{event.expenses.length} expense items</p>
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase text-[#4A281C]/65">
              Stock Transfers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#4A281C] font-mono">
              {event.transfers.length}
            </div>
            <p className="text-xs text-[#4A281C]/60">Excluded from revenue until sold</p>
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase text-[#4A281C]/65">
              Net Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#4A281C] font-mono">
              {event.settlement ? formatINR(event.settlement.netProfit) : "Pending"}
            </div>
            <p className="text-xs text-[#4A281C]/60">
              {event.settlement
                ? `Wastage ${event.settlement.wastagePercent}%`
                : "Settle event to finalize P&L"}
            </p>
          </CardContent>
        </Card>
      </div>

      {!isLocked && (
        <div className="flex flex-wrap gap-2">
          {canTransfer && (
            <Button
              variant="outline"
              onClick={() => setTrOpen(true)}
              className="border-[#4A281C]/25 text-[#4A281C]"
            >
              <Package className="mr-1.5 h-4 w-4" />
              Transfer Stock
            </Button>
          )}
          {canManage && (
            <>
              <Button
                variant="outline"
                onClick={() => setSaleOpen(true)}
                className="border-[#4A281C]/25 text-[#4A281C]"
              >
                <IndianRupee className="mr-1.5 h-4 w-4" />
                Record Sale
              </Button>
              <Button
                variant="outline"
                onClick={() => setExpOpen(true)}
                className="border-[#4A281C]/25 text-[#4A281C]"
              >
                <Receipt className="mr-1.5 h-4 w-4" />
                Add Expense
              </Button>
            </>
          )}
          {canSettle && (
            <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
              <Link href={`/events/settlement?eventId=${event.id}`}>
                <Calculator className="mr-1.5 h-4 w-4" />
                Settle &amp; Reconcile
              </Link>
            </Button>
          )}
        </div>
      )}

      {event.settlement && (
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-emerald-900">
              Locked Event Settlement Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-4">
            <div>
              <div className="text-xs text-emerald-800/75">Gross Profit</div>
              <div className="font-mono font-semibold text-emerald-950">
                {formatINR(event.settlement.grossProfit)}
              </div>
            </div>
            <div>
              <div className="text-xs text-emerald-800/75">COGS / Wastage Loss</div>
              <div className="font-mono font-semibold text-emerald-950">
                {formatINR(event.settlement.totalCogs)} / {formatINR(event.settlement.wastageLoss)}
              </div>
            </div>
            <div>
              <div className="text-xs text-emerald-800/75">Cash / UPI Counted</div>
              <div className="font-mono font-semibold text-emerald-950">
                {formatINR(event.settlement.actualCashCounted)} / {formatINR(event.settlement.actualUpiReceived)}
              </div>
            </div>
            <div>
              <div className="text-xs text-emerald-800/75">Payment Variance</div>
              <div className="font-mono font-semibold text-emerald-950">
                {formatINR(event.settlement.paymentVariance)}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#4A281C]">Stock Transferred to Stall</h2>
          {canTransfer && !isLocked && (
            <Button size="sm" variant="ghost" onClick={() => setTrOpen(true)}>
              <Plus className="mr-1 h-3.5 w-3.5" /> Add Transfer
            </Button>
          )}
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
              <tr>
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5 text-right">Transferred</th>
                <th className="px-4 py-2.5 text-right">Sold</th>
                <th className="px-4 py-2.5 text-right">Returned</th>
                <th className="px-4 py-2.5 text-right">Wasted</th>
                <th className="px-4 py-2.5 text-right">Closing</th>
                <th className="px-4 py-2.5 text-right">Unit Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4A281C]/10">
              {event.transfers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-[#4A281C]/60">
                    No stock transferred to this stall yet.
                  </td>
                </tr>
              ) : (
                event.transfers.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-2.5 font-medium text-[#4A281C]">
                      {t.itemName} <span className="text-xs text-[#4A281C]/55">({t.unitCode})</span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono">{t.transferredQty}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{t.soldQty}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{t.returnedQty}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{t.wastedQty}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{t.closingQty}</td>
                    <td className="px-4 py-2.5 text-right font-mono">{formatINR(t.unitCostSnapshot)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[#4A281C]">Stall Sales</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-4 py-2.5 text-right">Qty</th>
                  <th className="px-4 py-2.5">Method</th>
                  <th className="px-4 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {event.sales.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-[#4A281C]/60">
                      No sales recorded yet.
                    </td>
                  </tr>
                ) : (
                  event.sales.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-[#4A281C]">{s.itemLabel}</div>
                        <div className="text-xs text-[#4A281C]/55">{s.saleDate}</div>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono">{s.quantity}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant="outline" className="uppercase text-[10px]">
                          {s.paymentMethod}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium">
                        {formatINR(s.totalAmount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[#4A281C]">Event Expenses</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2.5">Type / Vendor</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {event.expenses.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-[#4A281C]/60">
                      No expenses recorded yet.
                    </td>
                  </tr>
                ) : (
                  event.expenses.map((x) => (
                    <tr key={x.id}>
                      <td className="px-4 py-2.5">
                        <div className="font-medium capitalize text-[#4A281C]">{x.expenseType}</div>
                        <div className="text-xs text-[#4A281C]/55">
                          {x.vendorName || x.description || "—"}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#4A281C]/75">{x.expenseDate}</td>
                      <td className="px-4 py-2.5 text-right font-mono font-medium">
                        {formatINR(x.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transfer Stock Dialog */}
      <Dialog open={trOpen} onOpenChange={setTrOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer Stock to Stall</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-xs text-[#4A281C]/70">
              Deducts from main inventory via <code>transfer_out</code>. Does NOT count as revenue until recorded as sold.
            </p>
            <div className="space-y-1">
              <Label>Inventory Item *</Label>
              <select
                value={trItemId}
                onChange={(e) => setTrItemId(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {inventoryItems.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.name} ({it.availableQty} {it.unitCode} avail)
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Quantity *</Label>
                <Input type="number" step="0.01" min="0" value={trQty} onChange={(e) => setTrQty(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Planned Selling Price (₹)</Label>
                <Input type="number" step="0.01" min="0" value={trSellPrice} onChange={(e) => setTrSellPrice(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTrOpen(false)}>Cancel</Button>
            <Button onClick={submitTransfer} disabled={isPending || !trItemId} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Transferring..." : "Transfer Stock"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Sale Dialog */}
      <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Stall Sale</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="col-span-2 space-y-1">
              <Label>Item Label *</Label>
              <Input value={saleLabel} onChange={(e) => setSaleLabel(e.target.value)} placeholder="Eggless Brownie Box" />
            </div>
            <div className="space-y-1">
              <Label>Sale Date</Label>
              <Input type="date" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Payment Method</Label>
              <select
                value={saleMethod}
                onChange={(e) => setSaleMethod(e.target.value as "cash" | "upi" | "card" | "other")}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Quantity *</Label>
              <Input type="number" step="0.01" min="0" value={saleQty} onChange={(e) => setSaleQty(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Unit Price (₹) *</Label>
              <Input type="number" step="0.01" min="0" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Reference / UPI UTR</Label>
              <Input value={saleRef} onChange={(e) => setSaleRef(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaleOpen(false)}>Cancel</Button>
            <Button onClick={submitSale} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Record Sale"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Expense Dialog */}
      <Dialog open={expOpen} onOpenChange={setExpOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Event Expense</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Type</Label>
              <select
                value={expType}
                onChange={(e) => setExpType(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {EXPENSE_TYPES.map((et) => (
                  <option key={et.value} value={et.value}>{et.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Date</Label>
              <Input type="date" value={expDate} onChange={(e) => setExpDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Amount (₹) *</Label>
              <Input type="number" step="0.01" min="0" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Payment Method</Label>
              <select
                value={expMethod}
                onChange={(e) => setExpMethod(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
                <option value="cheque">Cheque</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Vendor</Label>
              <Input value={expVendor} onChange={(e) => setExpVendor(e.target.value)} placeholder="Organizer / Transporter" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Description</Label>
              <Input value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="Stall booking fee, generator, etc." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExpOpen(false)}>Cancel</Button>
            <Button onClick={submitExpense} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Expense"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
