"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/decimal";
import { recordReconciliationAction } from "../actions";
import type { BankAccountRow, ReconciliationRow } from "../types";

interface Props {
  bankAccounts: BankAccountRow[];
  reconciliations: ReconciliationRow[];
  canPost: boolean;
  todayIso: string;
}

export function BankReconciliationClient({
  bankAccounts,
  reconciliations,
  canPost,
  todayIso,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [bankAccountId, setBankAccountId] = useState(bankAccounts[0]?.id ?? "");
  const [statementDate, setStatementDate] = useState(todayIso);
  const [statementClosing, setStatementClosing] = useState("0");
  const [bookClosing, setBookClosing] = useState("0");
  const [notes, setNotes] = useState("");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await recordReconciliationAction({
        bankAccountId,
        statementDate,
        statementClosingBalance: statementClosing,
        bookClosingBalance: bookClosing,
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Bank reconciliation snapshot saved.");
      setNotes("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canPost && bankAccounts.length > 0 && (
        <form onSubmit={handleSave} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-5 sm:items-end">
          <div className="space-y-1">
            <Label className="text-xs">Account</Label>
            <select value={bankAccountId} onChange={(e) => setBankAccountId(e.target.value)} className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm">
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>{b.accountName}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Statement Date</Label>
            <Input type="date" required value={statementDate} onChange={(e) => setStatementDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Statement Balance (₹)</Label>
            <Input type="number" step="0.01" required value={statementClosing} onChange={(e) => setStatementClosing(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Book Balance (₹)</Label>
            <Input type="number" step="0.01" required value={bookClosing} onChange={(e) => setBookClosing(e.target.value)} />
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            Save Snapshot
          </Button>
          <div className="sm:col-span-5 space-y-1">
            <Label className="text-xs">Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Outstanding cheques or settlement lag notes..." />
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Date / Account</th>
              <th className="px-4 py-3 text-right">Statement</th>
              <th className="px-4 py-3 text-right">Book</th>
              <th className="px-4 py-3 text-right">Difference</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {reconciliations.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No bank reconciliations logged yet.
                </td>
              </tr>
            ) : (
              reconciliations.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{r.bankAccountName}</div>
                    <div className="text-xs text-[#4A281C]/60">{r.statementDate}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(r.statementClosingBalance)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(r.bookClosingBalance)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(r.differenceAmount)}</td>
                  <td className="px-4 py-3">
                    <Badge className={r.status === "reconciled" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}>
                      {r.status}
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
