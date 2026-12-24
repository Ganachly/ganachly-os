"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { createProductionPlanAction } from "../actions";
import type { ProductionPlanRow } from "../types";

interface Props {
  plans: ProductionPlanRow[];
  canPlan: boolean;
  todayIso: string;
}

export function ProductionPlansClient({ plans, canPlan, todayIso }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [planDate, setPlanDate] = useState(todayIso);
  const [shiftLabel, setShiftLabel] = useState("Morning");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createProductionPlanAction({ planDate, shiftLabel, notes });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Production plan ${res.data.planNumber} created.`);
      setNotes("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canPlan && (
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <div className="space-y-1">
            <Label className="text-xs">Plan Date</Label>
            <Input type="date" required value={planDate} onChange={(e) => setPlanDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Shift</Label>
            <select
              value={shiftLabel}
              onChange={(e) => setShiftLabel(e.target.value)}
              className="h-9 rounded-md border border-input bg-white px-3 text-sm"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
              <option value="Event Prep">Event Prep</option>
            </select>
          </div>
          <div className="flex-1 min-w-[200px] space-y-1">
            <Label className="text-xs">Plan Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Orders or counter restock goals..." />
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            Create Daily Plan
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Plan #</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Shift</th>
              <th className="px-4 py-3 text-right">Batches</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {plans.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No production plans created yet.
                </td>
              </tr>
            ) : (
              plans.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono font-medium text-[#4A281C]">{p.planNumber}</td>
                  <td className="px-4 py-3">{p.planDate}</td>
                  <td className="px-4 py-3">{p.shiftLabel}</td>
                  <td className="px-4 py-3 text-right font-mono">{p.batchCount}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize">{p.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/70">{p.notes || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
