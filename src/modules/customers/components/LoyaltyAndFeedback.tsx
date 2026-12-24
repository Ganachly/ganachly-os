"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adjustLoyaltyPointsAction, createFeedbackAction, toggleFeedbackResolvedAction } from "../actions";
import type { CustomerFeedbackRow, CustomerRow, LoyaltyTransactionRow } from "../types";

export function LoyaltyManager({
  customers,
  transactions,
  canManage,
}: {
  customers: CustomerRow[];
  transactions: LoyaltyTransactionRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    customerId: customers[0]?.id ?? "",
    txType: "earn" as const,
    points: "50",
    reason: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await adjustLoyaltyPointsAction(form);
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Updated! New balance: ${res.data.balanceAfter} pts.`);
      setForm((s) => ({ ...s, reason: "" }));
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {canManage && customers.length > 0 ? (
        <Card>
          <CardHeader><CardTitle className="text-sm">Adjust Loyalty Points</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-5 items-end">
              <div className="space-y-1 sm:col-span-2">
                <Label>Customer</Label>
                <select
                  value={form.customerId}
                  onChange={(e) => setForm((s) => ({ ...s, customerId: e.target.value }))}
                  className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName} ({c.loyaltyPoints} pts)</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Type</Label>
                <select
                  value={form.txType}
                  onChange={(e) => setForm((s) => ({ ...s, txType: e.target.value as typeof form.txType }))}
                  className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="earn">Earn (+)</option>
                  <option value="redeem">Redeem (-)</option>
                  <option value="expire">Expire (-)</option>
                  <option value="adjust">Manual (+/-)</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Points</Label>
                <Input required value={form.points} onChange={(e) => setForm((s) => ({ ...s, points: e.target.value }))} />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
              </Button>
              <div className="space-y-1 sm:col-span-5">
                <Label>Reason</Label>
                <Input required placeholder="e.g. Festive bonus or reward redemption" value={form.reason} onChange={(e) => setForm((s) => ({ ...s, reason: e.target.value }))} />
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader><CardTitle className="text-sm">Immutable Loyalty Ledger</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-xs">
          {transactions.length === 0 ? (
            <p className="text-muted-foreground">No loyalty transactions recorded yet.</p>
          ) : (
            transactions.map((t) => (
              <div key={t.id} className="flex justify-between rounded-lg border border-border px-3 py-2">
                <span>
                  <strong>{t.customerName}</strong> · <span className="uppercase">{t.txType}</span> · {t.reason}
                </span>
                <span className="font-mono tabular-nums">
                  {Number(t.points) > 0 ? "+" : ""}{t.points} (bal {t.balanceAfter})
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function FeedbackManager({
  customers,
  feedback,
  canManage,
}: {
  customers: CustomerRow[];
  feedback: CustomerFeedbackRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ customerId: "", rating: "5", comment: "", channel: "whatsapp" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await createFeedbackAction(form);
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Feedback recorded.");
      setForm((s) => ({ ...s, comment: "" }));
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {canManage ? (
        <Card>
          <CardHeader><CardTitle className="text-sm">Log Customer Feedback</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4 items-end">
              <div className="space-y-1">
                <Label>Customer</Label>
                <select
                  value={form.customerId}
                  onChange={(e) => setForm((s) => ({ ...s, customerId: e.target.value }))}
                  className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="">Walk-in / Anonymous</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.fullName}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Rating</Label>
                <select
                  value={form.rating}
                  onChange={(e) => setForm((s) => ({ ...s, rating: e.target.value }))}
                  className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} ★</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Comment</Label>
                <Input placeholder="Taste, packaging, delivery..." value={form.comment} onChange={(e) => setForm((s) => ({ ...s, comment: e.target.value }))} />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader><CardTitle className="text-sm">Recent Feedback ({feedback.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {feedback.length === 0 ? (
            <p className="text-sm text-muted-foreground">No feedback logged yet.</p>
          ) : (
            feedback.map((f) => (
              <div key={f.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-3 text-sm">
                <div>
                  <p className="font-medium">{f.customerName} · {"★".repeat(f.rating)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{f.comment || "No comment"}</p>
                </div>
                {canManage ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleFeedbackResolvedAction(f.id, !f.resolved);
                      router.refresh();
                    }}
                    className="cursor-pointer"
                  >
                    <Badge variant={f.resolved ? "success" : "warning"}>
                      {f.resolved ? "Resolved" : "Open"}
                    </Badge>
                  </button>
                ) : (
                  <Badge variant={f.resolved ? "success" : "warning"}>
                    {f.resolved ? "Resolved" : "Open"}
                  </Badge>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
