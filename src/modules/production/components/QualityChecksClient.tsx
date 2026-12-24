"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatISTDateTime } from "@/lib/datetime";
import { recordQualityCheckAction } from "../actions";
import type { ProductionBatchRow, QualityCheckRow } from "../types";

interface Props {
  checks: QualityCheckRow[];
  batches: ProductionBatchRow[];
  canQc: boolean;
}

export function QualityChecksClient({ checks, batches, canQc }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [batchId, setBatchId] = useState(batches[0]?.id ?? "");
  const [checkStatus, setCheckStatus] = useState<"pass" | "fail" | "conditional">("pass");
  const [tasteScore, setTasteScore] = useState("5");
  const [textureScore, setTextureScore] = useState("5");
  const [appearanceScore, setAppearanceScore] = useState("5");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await recordQualityCheckAction({
        productionBatchId: batchId,
        checkStatus,
        tasteScore: Number(tasteScore),
        textureScore: Number(textureScore),
        appearanceScore: Number(appearanceScore),
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Quality check recorded.");
      setNotes("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canQc && (
        <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-6 sm:items-end">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Production Batch *</Label>
            <select
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              {batches.length === 0 ? (
                <option value="">No batches yet</option>
              ) : (
                batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.batchNumber} — {b.recipeName}
                  </option>
                ))
              )}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Result</Label>
            <select
              value={checkStatus}
              onChange={(e) => setCheckStatus(e.target.value as "pass" | "fail" | "conditional")}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              <option value="pass">Pass</option>
              <option value="conditional">Conditional</option>
              <option value="fail">Fail</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Taste (1-5)</Label>
            <Input type="number" min="1" max="5" value={tasteScore} onChange={(e) => setTasteScore(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Texture (1-5)</Label>
            <Input type="number" min="1" max="5" value={textureScore} onChange={(e) => setTextureScore(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Appearance (1-5)</Label>
            <Input type="number" min="1" max="5" value={appearanceScore} onChange={(e) => setAppearanceScore(e.target.value)} />
          </div>
          <div className="sm:col-span-5 space-y-1">
            <Label className="text-xs">QC Notes</Label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Crumb, moisture, weight variance, glaze shine..." />
          </div>
          <Button type="submit" disabled={isPending || batches.length === 0} className="bg-[#4A281C] text-[#FFF4E3]">
            Record QC
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Checked (IST)</th>
              <th className="px-4 py-3">Batch / Recipe</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-4 py-3 text-center">Scores (A/T/Tx)</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {checks.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No quality checks logged yet.
                </td>
              </tr>
            ) : (
              checks.map((q) => (
                <tr key={q.id}>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/70">{formatISTDateTime(q.checkedAt)}</td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-xs font-semibold text-[#4A281C]">{q.batchNumber}</div>
                    <div className="text-xs text-[#4A281C]/65">{q.recipeName}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        q.checkStatus === "pass"
                          ? "bg-emerald-100 text-emerald-800"
                          : q.checkStatus === "fail"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }
                    >
                      {q.checkStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-center font-mono text-xs">
                    {q.appearanceScore ?? "—"}/{q.tasteScore ?? "—"}/{q.textureScore ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">{q.notes || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
