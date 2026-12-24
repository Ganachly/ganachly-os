"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/decimal";
import { recordSupplierInvoiceAction, recordSupplierPaymentAction } from "../actions";
import type { SupplierInvoiceRow, SupplierRow } from "../types";

interface Props {
  invoices: SupplierInvoiceRow[];
  suppliers: SupplierRow[];
  canCreate: boolean;
  canPay: boolean;
  todayIso: string;
}

export function SupplierInvoicesClient({
  invoices,
  suppliers,
  canCreate,
  canPay,
  todayIso,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [supInvNo, setSupInvNo] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(todayIso);
  const [dueDate, setDueDate] = useState("");
  const [taxable, setTaxable] = useState("");
  const [tax, setTax] = useState("0");
  const [itc, setItc] = useState<"eligible" | "ineligible" | "pending_review">("pending_review");

  const [payInv, setPayInv] = useState<SupplierInvoiceRow | null>(null);
  const [payAmt, setPayAmt] = useState("");
  const [payMethod, setPayMethod] = useState<"cash" | "upi" | "bank_transfer" | "card" | "cheque">("bank_transfer");
  const [payRef, setPayRef] = useState("");

  function handleRecordInvoice(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await recordSupplierInvoiceAction({
        supplierId,
        supplierInvoiceNumber: supInvNo,
        invoiceDate,
        dueDate: dueDate || "",
        taxableAmount: taxable,
        taxAmount: tax || "0",
        itcEligibility: itc,
        autoPost: true,
        idempotencyKey: `bill_${supplierId}_${supInvNo}_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Bill ${res.data.billNumber} recorded with balanced AP journal.`);
      setSupInvNo("");
      setTaxable("");
      setTax("0");
      router.refresh();
    });
  }

  function handlePay() {
    if (!payInv) return;
    startTransition(async () => {
      const res = await recordSupplierPaymentAction({
        supplierId: payInv.supplierId,
        supplierInvoiceId: payInv.id,
        paymentDate: todayIso,
        amount: payAmt,
        paymentMethod: payMethod,
        referenceNumber: payRef,
        idempotencyKey: `spay_${payInv.id}_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Payment ${res.data.paymentNumber} posted.`);
      setPayInv(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canCreate && suppliers.length > 0 && (
        <form onSubmit={handleRecordInvoice} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-4 sm:items-end">
          <div className="space-y-1">
            <Label className="text-xs">Supplier *</Label>
            <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Supplier Invoice # *</Label>
            <Input required value={supInvNo} onChange={(e) => setSupInvNo(e.target.value)} placeholder="INV/2026/014" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Invoice Date</Label>
            <Input type="date" required value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Due Date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Taxable Value (₹) *</Label>
            <Input type="number" step="0.01" required value={taxable} onChange={(e) => setTaxable(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Total GST (₹)</Label>
            <Input type="number" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">ITC Eligibility</Label>
            <select value={itc} onChange={(e) => setItc(e.target.value as typeof itc)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              <option value="pending_review">Pending CA Review</option>
              <option value="eligible">Eligible ITC</option>
              <option value="ineligible">Ineligible (Capitalise)</option>
            </select>
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            Record Bill
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Bill / Inv #</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Balance</th>
              <th className="px-4 py-3">ITC</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No supplier invoices recorded yet.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-medium text-[#4A281C]">{inv.internalBillNumber}</div>
                    <div className="text-xs text-[#4A281C]/60">
                      Ref: {inv.supplierInvoiceNumber} · {inv.invoiceDate}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">{inv.supplierName}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(inv.totalAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-rose-800">
                    {formatINR(inv.balanceDue)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="text-xs capitalize">
                      {inv.itcEligibility.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        inv.paymentStatus === "paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : inv.paymentStatus === "partial"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }
                    >
                      {inv.paymentStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canPay && Number(inv.balanceDue) > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setPayInv(inv);
                          setPayAmt(inv.balanceDue);
                          setPayRef("");
                        }}
                      >
                        Pay
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={Boolean(payInv)} onOpenChange={(o) => !o && setPayInv(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Pay Supplier Bill — {payInv?.internalBillNumber}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <Label>Amount (Balance: {payInv ? formatINR(payInv.balanceDue) : "₹0"})</Label>
              <Input type="number" step="0.01" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Payment Method</Label>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as typeof payMethod)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
                <option value="bank_transfer">Bank Transfer (NEFT/IMPS)</option>
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
                <option value="card">Card</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Reference / UTR</Label>
              <Input value={payRef} onChange={(e) => setPayRef(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayInv(null)}>Cancel</Button>
            <Button onClick={handlePay} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              Post Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
