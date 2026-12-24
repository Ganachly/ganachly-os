"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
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
import { validateJournalBalance } from "../accounting";
import { postJournalEntryAction, reverseJournalEntryAction } from "../actions";
import type { AccountRow, JournalEntryRow } from "../types";

interface Props {
  journals: JournalEntryRow[];
  accounts: AccountRow[];
  canPost: boolean;
  todayIso: string;
}

export function JournalsClient({ journals, accounts, canPost, todayIso }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [entryDate, setEntryDate] = useState(todayIso);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [narration, setNarration] = useState("");
  const [lines, setLines] = useState([
    { accountId: accounts[0]?.id ?? "", description: "", debitAmount: "", creditAmount: "0" },
    { accountId: accounts[1]?.id ?? accounts[0]?.id ?? "", description: "", debitAmount: "0", creditAmount: "" },
  ]);

  const [revTarget, setRevTarget] = useState<JournalEntryRow | null>(null);
  const [revReason, setRevReason] = useState("");

  const balanceCheck = useMemo(
    () =>
      validateJournalBalance(
        lines.map((l) => ({
          debitAmount: l.debitAmount || "0",
          creditAmount: l.creditAmount || "0",
        }))
      ),
    [lines]
  );

  function addLine() {
    setLines((prev) => [
      ...prev,
      { accountId: accounts[0]?.id ?? "", description: "", debitAmount: "0", creditAmount: "0" },
    ]);
  }

  function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!balanceCheck.balanced) {
      toast.error(balanceCheck.error ?? "Journal entry must balance.");
      return;
    }
    startTransition(async () => {
      const res = await postJournalEntryAction({
        entryDate,
        referenceNumber,
        narration,
        idempotencyKey: `jrn_${Date.now()}`,
        lines: lines.map((l) => ({
          accountId: l.accountId,
          description: l.description,
          debitAmount: l.debitAmount || "0",
          creditAmount: l.creditAmount || "0",
        })),
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Posted balanced journal ${res.data.entryNumber}.`);
      setNarration("");
      setReferenceNumber("");
      router.refresh();
    });
  }

  function handleReverse() {
    if (!revTarget) return;
    startTransition(async () => {
      const res = await reverseJournalEntryAction({
        journalEntryId: revTarget.id,
        reason: revReason,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Reversed via ${res.data.reversalEntryNumber}.`);
      setRevTarget(null);
      setRevReason("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canPost && (
        <form onSubmit={handlePost} className="space-y-4 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-[#4A281C]">Post Balanced Journal Entry</h2>
              <p className="text-xs text-[#4A281C]/65">
                Posted entries are strictly immutable. Corrections require an audited reversal entry.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addLine}>
              <Plus className="mr-1 h-3.5 w-3.5" /> Add Line
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs">Date *</Label>
              <Input type="date" required value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Reference #</Label>
              <Input value={referenceNumber} onChange={(e) => setReferenceNumber(e.target.value)} placeholder="e.g. CAP-01" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Narration *</Label>
              <Input required minLength={3} value={narration} onChange={(e) => setNarration(e.target.value)} placeholder="Owner capital introduced..." />
            </div>
          </div>

          <div className="space-y-2">
            {lines.map((l, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg bg-[#FFF4E3]/40 p-2.5 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-4 space-y-1">
                  <Label className="text-xs">Account</Label>
                  <select
                    value={l.accountId}
                    onChange={(e) =>
                      setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, accountId: e.target.value } : r)))
                    }
                    className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>{a.code} — {a.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <Label className="text-xs">Line Note</Label>
                  <Input
                    value={l.description}
                    onChange={(e) =>
                      setLines((prev) => prev.map((r, i) => (i === idx ? { ...r, description: e.target.value } : r)))
                    }
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Debit (₹)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={l.debitAmount}
                    onChange={(e) =>
                      setLines((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, debitAmount: e.target.value, creditAmount: Number(e.target.value) > 0 ? "0" : r.creditAmount } : r
                        )
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Credit (₹)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={l.creditAmount}
                    onChange={(e) =>
                      setLines((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, creditAmount: e.target.value, debitAmount: Number(e.target.value) > 0 ? "0" : r.debitAmount } : r
                        )
                      )
                    }
                  />
                </div>
                <div className="sm:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={lines.length <= 2}
                    onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs font-mono">
              Debits: <strong>{formatINR(balanceCheck.totalDebit)}</strong> · Credits:{" "}
              <strong>{formatINR(balanceCheck.totalCredit)}</strong>{" "}
              {balanceCheck.balanced ? (
                <Badge className="ml-2 bg-emerald-100 text-emerald-800">Balanced</Badge>
              ) : (
                <Badge className="ml-2 bg-rose-100 text-rose-800">Unbalanced</Badge>
              )}
            </div>
            <Button type="submit" disabled={isPending || !balanceCheck.balanced} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Posting..." : "Post Journal Entry"}
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {journals.length === 0 ? (
          <div className="rounded-xl border border-[#4A281C]/15 bg-white p-10 text-center text-sm text-[#4A281C]/60">
            No journal entries posted yet.
          </div>
        ) : (
          journals.map((j) => (
            <div key={j.id} className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-semibold text-[#4A281C]">{j.entryNumber}</span>
                  <span className="ml-2 text-xs text-[#4A281C]/60">{j.entryDate} · {j.sourceType.replace(/_/g, " ")}</span>
                  <div className="text-sm text-[#4A281C]/85">{j.narration}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={j.status === "reversed" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}>
                    {j.status}
                  </Badge>
                  <span className="font-mono text-sm font-semibold text-[#4A281C]">{formatINR(j.totalDebit)}</span>
                  {canPost && j.status === "posted" && j.sourceType !== "reversal" && (
                    <Button size="sm" variant="outline" onClick={() => setRevTarget(j)}>
                      <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reverse
                    </Button>
                  )}
                </div>
              </div>
              <div className="divide-y divide-[#4A281C]/5 border-t border-[#4A281C]/10 pt-1 text-xs">
                {j.lines.map((l) => (
                  <div key={l.id} className="grid grid-cols-12 py-1">
                    <span className="col-span-6 font-medium text-[#4A281C]">{l.accountCode} — {l.accountName}</span>
                    <span className="col-span-3 text-right font-mono text-[#4A281C]/80">
                      {Number(l.debitAmount) > 0 ? formatINR(l.debitAmount) : "—"}
                    </span>
                    <span className="col-span-3 text-right font-mono text-[#4A281C]/80">
                      {Number(l.creditAmount) > 0 ? formatINR(l.creditAmount) : "—"}
                    </span>
                  </div>
                ))}
              </div>
              {j.reversalReason && (
                <div className="text-xs text-amber-800">Reversal reason: {j.reversalReason}</div>
              )}
            </div>
          ))
        )}
      </div>

      <Dialog open={Boolean(revTarget)} onOpenChange={(o) => !o && setRevTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reverse Journal — {revTarget?.entryNumber}</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-[#4A281C]/70">
            Creates an equal and opposite reversal journal while keeping the original entry permanently visible for audit.
          </p>
          <div className="space-y-1 py-2">
            <Label>Audit Reason (min 5 chars) *</Label>
            <Input required minLength={5} value={revReason} onChange={(e) => setRevReason(e.target.value)} placeholder="Explain why this entry is reversed" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevTarget(null)}>Cancel</Button>
            <Button onClick={handleReverse} disabled={isPending || revReason.trim().length < 5} className="bg-amber-700 text-white hover:bg-amber-800">
              Confirm Reversal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
