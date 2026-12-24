"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { addCustomerAddressAction, addCustomerNoteAction } from "../actions";
import type { CustomerAddressRow, CustomerNoteRow, CustomerRow, LoyaltyTransactionRow } from "../types";

export function CustomerDetailClient({
  customer,
  addresses,
  notes,
  loyalty,
  orders,
  canManage,
}: {
  customer: CustomerRow;
  addresses: CustomerAddressRow[];
  notes: CustomerNoteRow[];
  loyalty: LoyaltyTransactionRow[];
  orders: { id: string; orderNumber: string; totalAmount: string; paymentStatus: string; orderStatus: string; orderDate: string }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [addr, setAddr] = useState({ label: "Home", addressLine1: "", city: "Faridabad", pincode: "" });

  const handleNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addCustomerNoteAction({ customerId: customer.id, note });
      if (!res.ok) return toast.error(res.error.message);
      setNote("");
      toast.success("Note saved.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleAddr = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addCustomerAddressAction({ customerId: customer.id, ...addr });
      if (!res.ok) return toast.error(res.error.message);
      setAddr({ label: "Home", addressLine1: "", city: "Faridabad", pincode: "" });
      toast.success("Address added.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Orders</CardDescription></CardHeader><CardContent><p className="text-xl font-bold tabular-nums">{customer.orderCount}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Lifetime Spend</CardDescription></CardHeader><CardContent><p className="text-xl font-bold tabular-nums">{formatINR(customer.totalSpent)}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Loyalty Points</CardDescription></CardHeader><CardContent><p className="text-xl font-bold tabular-nums">{customer.loyaltyPoints}</p></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Marketing Consent</CardDescription></CardHeader><CardContent><Badge variant={customer.marketingConsent ? "success" : "secondary"}>{customer.marketingConsent ? "Opted In" : "Not Given"}</Badge></CardContent></Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Order History</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {orders.length === 0 ? (
              <p className="text-xs text-muted-foreground">No orders yet.</p>
            ) : (
              orders.map((o) => (
                <Link key={o.id} href={`/orders/${o.id}`} className="flex justify-between items-center rounded-lg border border-border px-3 py-2 hover:bg-secondary/40">
                  <span>
                    <span className="font-mono font-medium">{o.orderNumber}</span>
                    <span className="block text-xs text-muted-foreground">{o.orderStatus} · {o.paymentStatus}</span>
                  </span>
                  <span className="tabular-nums font-medium">{formatINR(o.totalAmount)}</span>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Saved Addresses</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="rounded-lg border border-border px-3 py-2 text-xs">
                <p className="font-semibold">{a.label}</p>
                <p className="text-muted-foreground">{a.addressLine1}, {a.city} {a.pincode}</p>
              </div>
            ))}
            {canManage ? (
              <form onSubmit={handleAddr} className="grid gap-2 pt-2 sm:grid-cols-2">
                <Input placeholder="Label" value={addr.label} onChange={(e) => setAddr((s) => ({ ...s, label: e.target.value }))} />
                <Input placeholder="Pincode" value={addr.pincode} onChange={(e) => setAddr((s) => ({ ...s, pincode: e.target.value }))} />
                <Input required className="sm:col-span-2" placeholder="Street / Sector address" value={addr.addressLine1} onChange={(e) => setAddr((s) => ({ ...s, addressLine1: e.target.value }))} />
                <Button type="submit" size="sm" variant="outline" disabled={busy}>
                  <Plus className="h-3.5 w-3.5" /> Add Address
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {notes.map((n) => (
              <div key={n.id} className="rounded-lg border border-border px-3 py-2 text-xs">
                <p>{n.note}</p>
                <span className="text-[11px] text-muted-foreground">
                  {new Date(n.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                </span>
              </div>
            ))}
            {canManage ? (
              <form onSubmit={handleNote} className="flex gap-2">
                <Input required placeholder="Add note..." value={note} onChange={(e) => setNote(e.target.value)} />
                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Loyalty Ledger</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-xs">
            {loyalty.length === 0 ? (
              <p className="text-muted-foreground">No loyalty transactions yet.</p>
            ) : (
              loyalty.map((l) => (
                <div key={l.id} className="flex justify-between rounded-lg border border-border px-3 py-2">
                  <span>
                    <strong className="uppercase">{l.txType}</strong> · {l.reason}
                  </span>
                  <span className="font-mono tabular-nums">
                    {Number(l.points) > 0 ? "+" : ""}{l.points} (bal {l.balanceAfter})
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
