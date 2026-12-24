"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { closeShiftAction, openShiftAction } from "../actions";
import type { PosShiftRow } from "../types";

export function ShiftsManager({
  shifts,
  canManage,
}: {
  shifts: PosShiftRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const openShift = shifts.find((s) => s.status === "open") ?? null;
  const [busy, setBusy] = useState(false);
  const [openingCash, setOpeningCash] = useState("500.00");
  const [countedCash, setCountedCash] = useState(openShift?.expectedCash ?? "0.00");
  const [notes, setNotes] = useState("");

  const handleOpen = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await openShiftAction({ openingCash, notes });
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Shift ${res.data.shiftNumber} opened.`);
      setNotes("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!openShift) return;
    setBusy(true);
    try {
      const res = await closeShiftAction({
        shiftId: openShift.id,
        countedCash,
        notes,
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Shift closed. Variance: ${formatINR(res.data.cashVariance)}`);
      setNotes("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {canManage ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">
              {openShift ? `Active Shift: ${openShift.shiftNumber}` : "Open New Cash Shift"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {openShift ? (
              <form onSubmit={handleClose} className="grid gap-3 sm:grid-cols-4 items-end">
                <div className="space-y-1">
                  <Label className="text-xs">Expected Cash</Label>
                  <p className="h-9 flex items-center font-bold tabular-nums">{formatINR(openShift.expectedCash)}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Counted Cash (₹)</Label>
                  <Input required value={countedCash} onChange={(e) => setCountedCash(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Notes</Label>
                  <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Short/over explanation" />
                </div>
                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Close &amp; Reconcile
                </Button>
              </form>
            ) : (
              <form onSubmit={handleOpen} className="grid gap-3 sm:grid-cols-3 items-end">
                <div className="space-y-1">
                  <Label className="text-xs">Opening Drawer Cash (₹)</Label>
                  <Input required value={openingCash} onChange={(e) => setOpeningCash(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Notes</Label>
                  <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional shift note" />
                </div>
                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  Open Shift
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader><CardTitle className="text-sm">Shift History ({shifts.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-xs">
          {shifts.length === 0 ? (
            <p className="text-muted-foreground">No shifts recorded yet.</p>
          ) : (
            shifts.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3">
                <div>
                  <span className="font-mono font-semibold">{s.shiftNumber}</span>{" "}
                  <Badge variant={s.status === "open" ? "success" : "secondary"}>{s.status}</Badge>
                  <span className="block text-muted-foreground mt-0.5">
                    Opened {new Date(s.openedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                  </span>
                </div>
                <div className="text-right tabular-nums">
                  <p>Opening {formatINR(s.openingCash)} · Expected {formatINR(s.expectedCash)}</p>
                  {s.countedCash !== null ? (
                    <p className="text-muted-foreground">
                      Counted {formatINR(s.countedCash)} · Variance {formatINR(s.cashVariance ?? "0")}
                    </p>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
