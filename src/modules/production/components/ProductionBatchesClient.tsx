"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Play, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/decimal";
import {
  completeProductionBatchAction,
  createProductionBatchAction,
  updateProductionBatchStatusAction,
} from "../actions";
import type { ProductionBatchRow } from "../types";

interface RecipeOpt {
  id: string;
  name: string;
  yieldQty: string | null;
  yieldUnitCode: string | null;
}

interface FinishedItemOpt {
  id: string;
  name: string;
  sku: string;
}

interface Props {
  batches: ProductionBatchRow[];
  recipes: RecipeOpt[];
  finishedItems: FinishedItemOpt[];
  canPlan: boolean;
  canExecute: boolean;
  todayIso: string;
}

export function ProductionBatchesClient({
  batches,
  recipes,
  finishedItems,
  canPlan,
  canExecute,
  todayIso,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [createOpen, setCreateOpen] = useState(false);
  const [recipeId, setRecipeId] = useState(recipes[0]?.id ?? "");
  const [finishedItemId, setFinishedItemId] = useState("");
  const [scaleFactor, setScaleFactor] = useState("1");
  const [scheduledDate, setScheduledDate] = useState(todayIso);
  const [reserveIngredients, setReserveIngredients] = useState(true);
  const [notes, setNotes] = useState("");

  const [completeBatch, setCompleteBatch] = useState<ProductionBatchRow | null>(null);
  const [actualOutputQty, setActualOutputQty] = useState("");
  const [rejectedQty, setRejectedQty] = useState("0");
  const [finishedExpiryDate, setFinishedExpiryDate] = useState("");

  function handleCreate() {
    startTransition(async () => {
      const res = await createProductionBatchAction({
        recipeId,
        finishedItemId: finishedItemId || "",
        scaleFactor,
        reserveIngredients,
        scheduledDate,
        notes,
        idempotencyKey: `prd_${recipeId}_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Batch ${res.data.batchNumber} created.`);
      setCreateOpen(false);
      router.refresh();
    });
  }

  function handleStart(batchId: string) {
    startTransition(async () => {
      const res = await updateProductionBatchStatusAction({
        batchId,
        status: "in_progress",
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Batch moved to In Progress.");
      router.refresh();
    });
  }

  function handleComplete() {
    if (!completeBatch) return;
    startTransition(async () => {
      const res = await completeProductionBatchAction({
        productionBatchId: completeBatch.id,
        actualOutputQty,
        rejectedQty: rejectedQty || "0",
        finishedExpiryDate: finishedExpiryDate || "",
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        `Batch completed! Actual unit cost frozen at ${formatINR(res.data.actualUnitCost)}.`
      );
      setCompleteBatch(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {canPlan && (
          <Button onClick={() => setCreateOpen(true)} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Plus className="mr-1.5 h-4 w-4" />
            Schedule Production Batch
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Batch # / Date</th>
              <th className="px-4 py-3">Recipe</th>
              <th className="px-4 py-3 text-right">Planned</th>
              <th className="px-4 py-3 text-right">Actual / Rej</th>
              <th className="px-4 py-3 text-right">Cost / Unit</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {batches.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No production batches scheduled yet.
                </td>
              </tr>
            ) : (
              batches.map((b) => (
                <tr key={b.id} className="hover:bg-[#FFF4E3]/30">
                  <td className="px-4 py-3">
                    <div className="font-mono font-medium text-[#4A281C]">{b.batchNumber}</div>
                    <div className="text-xs text-[#4A281C]/60">{b.scheduledDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">
                      {b.recipeName} <span className="text-xs text-[#4A281C]/50">v{b.recipeVersionNumber}</span>
                    </div>
                    <div className="text-xs text-[#4A281C]/60">
                      Scale {b.scaleFactor}×{b.finishedItemName ? ` → ${b.finishedItemName}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{Number(b.plannedOutputQty)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {b.status === "completed" ? (
                      <>
                        {Number(b.actualOutputQty)}
                        {Number(b.rejectedQty) > 0 && (
                          <span className="ml-1 text-xs text-rose-700">({Number(b.rejectedQty)} rej)</span>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {b.status === "completed" ? (
                      <span className="font-semibold text-[#4A281C]">{formatINR(b.actualUnitCost)}</span>
                    ) : (
                      <span className="text-xs text-[#4A281C]/60">Est {formatINR(b.plannedCost)}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        b.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : b.status === "in_progress"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-800"
                      }
                    >
                      {b.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {canExecute &&
                        ["planned", "approved", "ingredients_reserved"].includes(b.status) && (
                          <Button size="sm" variant="outline" onClick={() => handleStart(b.id)} disabled={isPending}>
                            <Play className="mr-1 h-3.5 w-3.5" />
                            Start
                          </Button>
                        )}
                      {canExecute &&
                        !["completed", "cancelled", "rejected"].includes(b.status) && (
                          <Button
                            size="sm"
                            className="bg-emerald-700 text-white hover:bg-emerald-800"
                            onClick={() => {
                              setCompleteBatch(b);
                              setActualOutputQty(String(Number(b.plannedOutputQty)));
                              setRejectedQty("0");
                              setFinishedExpiryDate("");
                            }}
                          >
                            <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                            Complete
                          </Button>
                        )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Batch Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Production Batch</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1">
              <Label>Recipe *</Label>
              <select
                value={recipeId}
                onChange={(e) => setRecipeId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
              >
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} (Yield: {r.yieldQty ?? "?"} {r.yieldUnitCode ?? ""})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Scale Factor *</Label>
                <Input type="number" step="0.25" min="0.1" value={scaleFactor} onChange={(e) => setScaleFactor(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Scheduled Date *</Label>
                <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Finished Goods Item (optional)</Label>
              <select
                value={finishedItemId}
                onChange={(e) => setFinishedItemId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
              >
                <option value="">Auto-detect or none</option>
                {finishedItems.map((fi) => (
                  <option key={fi.id} value={fi.id}>
                    {fi.name} ({fi.sku})
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-[#4A281C]">
              <input
                type="checkbox"
                checked={reserveIngredients}
                onChange={(e) => setReserveIngredients(e.target.checked)}
              />
              Reserve raw materials in inventory now
            </label>
            <div className="space-y-1">
              <Label>Notes</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Order ref or kitchen note" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isPending || recipes.length === 0} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Creating..." : "Create Batch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Complete Batch Dialog */}
      <Dialog open={Boolean(completeBatch)} onOpenChange={(open) => !open && setCompleteBatch(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Batch — {completeBatch?.batchNumber}</DialogTitle>
          </DialogHeader>
          <p className="text-xs text-[#4A281C]/70">
            Completing atomically consumes ingredients via FEFO, freezes an immutable cost snapshot, and posts finished goods stock.
          </p>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Actual Good Output *</Label>
              <Input type="number" step="0.01" value={actualOutputQty} onChange={(e) => setActualOutputQty(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Rejected Qty</Label>
              <Input type="number" step="0.01" value={rejectedQty} onChange={(e) => setRejectedQty(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Finished Goods Expiry Date (optional)</Label>
              <Input type="date" value={finishedExpiryDate} onChange={(e) => setFinishedExpiryDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteBatch(null)}>
              Cancel
            </Button>
            <Button onClick={handleComplete} disabled={isPending} className="bg-emerald-700 text-white hover:bg-emerald-800">
              {isPending ? "Completing..." : "Complete & Post Stock"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
