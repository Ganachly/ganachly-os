"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import {
  generateOrderInvoiceAction,
  recordOrderPaymentAction,
  refundOrderAction,
  updateOrderStatusAction,
} from "../actions";
import { ORDER_STATUSES, type OrderDetailData } from "../types";

export function OrderDetailClient({
  detail,
  canEdit,
  canRefund,
}: {
  detail: OrderDetailData;
  canEdit: boolean;
  canRefund: boolean;
}) {
  const router = useRouter();
  const { order, items, payments, refunds, history, invoice } = detail;
  const [busy, setBusy] = useState(false);
  const [nextStatus, setNextStatus] = useState(order.orderStatus);
  const [statusReason, setStatusReason] = useState("");
  const [payAmount, setPayAmount] = useState(order.balanceDue);
  const [payMethod, setPayMethod] = useState<"upi" | "cash" | "card" | "bank_transfer">("upi");
  const [refundAmount, setRefundAmount] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const handleStatus = async () => {
    setBusy(true);
    try {
      const res = await updateOrderStatusAction({
        orderId: order.id,
        toStatus: nextStatus,
        reason: statusReason,
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Order status updated.");
      setStatusReason("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await recordOrderPaymentAction({
        orderId: order.id,
        amount: payAmount,
        paymentMethod: payMethod,
        paymentType: "balance",
        idempotencyKey: crypto.randomUUID(),
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Payment ${res.data.paymentNumber} recorded.`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleInvoice = async () => {
    setBusy(true);
    try {
      const res = await generateOrderInvoiceAction(order.id);
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Invoice ${res.data.invoiceNumber} ready.`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await refundOrderAction({
        orderId: order.id,
        amount: refundAmount,
        refundMethod: payMethod,
        reason: refundReason,
        idempotencyKey: crypto.randomUUID(),
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Refund ${res.data.refundNumber} processed.`);
      setRefundAmount("");
      setRefundReason("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Total Amount</CardDescription></CardHeader><CardContent><p className="text-xl font-bold tabular-nums">{formatINR(order.totalAmount)}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Paid</CardDescription></CardHeader><CardContent><p className="text-xl font-bold tabular-nums text-emerald-800">{formatINR(order.paidAmount)}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Balance Due</CardDescription></CardHeader><CardContent><p className="text-xl font-bold tabular-nums text-amber-800">{formatINR(order.balanceDue)}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Invoice</CardDescription></CardHeader><CardContent className="flex items-center justify-between gap-2">
          {invoice ? (
            <>
              <span className="font-mono text-xs font-semibold">{invoice.invoiceNumber}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <Button type="button" size="sm" variant="outline" disabled={busy || !canEdit} onClick={() => void handleInvoice()}>
              <FileText className="h-3.5 w-3.5" /> Generate
            </Button>
          )}
        </CardContent></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-sm">Frozen Line Items</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {items.map((it) => (
              <div key={it.id} className="flex justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <div>
                  <p className="font-medium">{it.productName}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {it.quantity} × {formatINR(it.unitPrice)} · GST {it.gstRatePercent}%
                    {it.customizationNotes ? ` · ${it.customizationNotes}` : ""}
                  </p>
                </div>
                <span className="tabular-nums font-medium">{formatINR(it.lineTotal)}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-border text-xs space-y-1 tabular-nums">
              <div className="flex justify-between"><span className="text-muted-foreground">Taxable</span><span>{formatINR(order.taxableAmount)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">CGST / SGST / IGST</span><span>{formatINR(order.cgstAmount)} / {formatINR(order.sgstAmount)} / {formatINR(order.igstAmount)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Packaging &amp; Delivery</span><span>{formatINR(order.packagingCharges)} + {formatINR(order.deliveryCharges)}</span></div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {canEdit ? (
            <Card>
              <CardHeader><CardTitle className="text-sm">Update Status</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm">
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>{st.replace(/_/g, " ")}</option>
                  ))}
                </select>
                <Input placeholder="Optional reason" value={statusReason} onChange={(e) => setStatusReason(e.target.value)} />
                <Button type="button" size="sm" className="w-full" disabled={busy} onClick={() => void handleStatus()}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update Status"}
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {canEdit && Number(order.balanceDue) > 0 ? (
            <Card>
              <CardHeader><CardTitle className="text-sm">Record Payment</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handlePayment} className="space-y-2">
                  <Label className="text-xs">Amount (₹)</Label>
                  <Input required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                  <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as typeof payMethod)} className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm">
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                  <Button type="submit" size="sm" variant="caramel" className="w-full" disabled={busy}>
                    Record Payment
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}

          {canRefund && Number(order.paidAmount) > Number(order.refundedAmount) ? (
            <Card>
              <CardHeader><CardTitle className="text-sm">Issue Refund</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleRefund} className="space-y-2">
                  <Input required placeholder="Refund ₹" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} />
                  <Input required placeholder="Reason" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} />
                  <Button type="submit" size="sm" variant="outline" className="w-full" disabled={busy}>
                    Process Refund
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Payments ({payments.length}) &amp; Refunds ({refunds.length})</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {payments.map((p) => (
              <div key={p.id} className="flex justify-between rounded-lg border border-border px-3 py-2">
                <span><strong className="font-mono">{p.paymentNumber}</strong> · {p.paymentMethod.toUpperCase()} ({p.paymentType})</span>
                <span className="tabular-nums font-medium text-emerald-800">+{formatINR(p.amount)}</span>
              </div>
            ))}
            {refunds.map((r) => (
              <div key={r.id} className="flex justify-between rounded-lg border border-red-200 bg-red-50/40 px-3 py-2">
                <span><strong className="font-mono">{r.refundNumber}</strong> · {r.reason}</span>
                <span className="tabular-nums font-medium text-red-800">-{formatINR(r.amount)}</span>
              </div>
            ))}
            {payments.length === 0 && refunds.length === 0 ? (
              <p className="text-muted-foreground">No payments recorded yet.</p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Immutable Status Timeline</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {history.map((h) => (
              <div key={h.id} className="flex justify-between gap-2 rounded-lg border border-border px-3 py-2">
                <span>
                  <Badge variant="outline" className="text-[10px]">{h.toStatus.replace(/_/g, " ")}</Badge>
                  {h.reason ? ` · ${h.reason}` : ""}
                </span>
                <span className="font-mono text-muted-foreground">
                  {new Date(h.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
