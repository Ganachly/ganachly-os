"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Calculator, CopyPlus, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/decimal";
import { formatISTDateTime } from "@/lib/datetime";
import { calculateRecipeCosting } from "../costing";
import { createRecipeVersionAction, recordCostOverrideAction } from "../actions";
import type { RecipeDetailData } from "../types";

interface Props {
  recipe: RecipeDetailData;
  canManage: boolean;
  canOverrideCost: boolean;
}

export function RecipeDetailClient({ recipe, canManage, canOverrideCost }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const currentVersion =
    recipe.versions.find((v) => v.id === recipe.currentVersionId) ??
    recipe.versions[0] ??
    null;

  const [selectedVersionId, setSelectedVersionId] = useState(currentVersion?.id ?? "");
  const activeVersion =
    recipe.versions.find((v) => v.id === selectedVersionId) ?? currentVersion;

  const [targetYield, setTargetYield] = useState(
    activeVersion ? String(Number(activeVersion.yieldQty)) : "1"
  );

  // Override state
  const [overrideCost, setOverrideCost] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  // New version quick clone state
  const [newVersionLabel, setNewVersionLabel] = useState("");
  const [newVersionNotes, setNewVersionNotes] = useState("");
  const [newLaborCost, setNewLaborCost] = useState(activeVersion?.laborCostPerBatch ?? "0");
  const [newOverheadCost, setNewOverheadCost] = useState(activeVersion?.overheadCostPerBatch ?? "0");

  const costing = useMemo(() => {
    if (!activeVersion) return null;
    const parsedTarget = Number(targetYield);
    return calculateRecipeCosting({
      yieldQty: activeVersion.yieldQty,
      targetOutputQty: parsedTarget > 0 ? parsedTarget : activeVersion.yieldQty,
      laborCostPerBatch: activeVersion.laborCostPerBatch,
      packagingCostPerBatch: activeVersion.packagingCostPerBatch,
      overheadCostPerBatch: activeVersion.overheadCostPerBatch,
      sellingPricePerUnit: recipe.sellingPrice,
      ingredients: activeVersion.ingredients.map((i) => ({
        inventoryItemId: i.inventoryItemId,
        itemName: i.itemName,
        quantity: i.quantity,
        unitCode: i.unitCode,
        baseUnitCode: i.baseUnitCode,
        conversionFactor: i.conversionFactor,
        avgUnitCost: i.avgUnitCost,
        wastagePercent: i.wastagePercent,
        isPackaging: i.isPackaging,
      })),
    });
  }, [activeVersion, targetYield, recipe.sellingPrice]);

  function handleRecordOverride(e: React.FormEvent) {
    e.preventDefault();
    if (!activeVersion || !costing) return;
    startTransition(async () => {
      const res = await recordCostOverrideAction({
        recipeId: recipe.id,
        recipeVersionId: activeVersion.id,
        calculatedUnitCost: costing.costPerUnit,
        overriddenUnitCost: overrideCost,
        reason: overrideReason,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Cost override recorded with audit trail.");
      setOverrideCost("");
      setOverrideReason("");
      router.refresh();
    });
  }

  function handleCloneVersion(e: React.FormEvent) {
    e.preventDefault();
    if (!activeVersion) return;
    startTransition(async () => {
      const res = await createRecipeVersionAction({
        recipeId: recipe.id,
        versionLabel: newVersionLabel || `v${recipe.versions.length + 1}.0`,
        yieldQty: activeVersion.yieldQty,
        yieldUnitId: activeVersion.yieldUnitId,
        portionSize: activeVersion.portionSize,
        instructions: activeVersion.instructions,
        bakingTempC: activeVersion.bakingTempC ?? "",
        bakingDurationMinutes: activeVersion.bakingDurationMinutes,
        coolingTimeMinutes: activeVersion.coolingTimeMinutes,
        laborTimeMinutes: activeVersion.laborTimeMinutes,
        laborCostPerBatch: newLaborCost || "0",
        packagingCostPerBatch: activeVersion.packagingCostPerBatch,
        overheadCostPerBatch: newOverheadCost || "0",
        shelfLifeHours: activeVersion.shelfLifeHours,
        storageInstructions: activeVersion.storageInstructions,
        equipmentNotes: activeVersion.equipmentNotes,
        changeNotes: newVersionNotes || "Updated recipe version",
        setAsCurrent: true,
        ingredients: activeVersion.ingredients.map((ing) => ({
          inventoryItemId: ing.inventoryItemId,
          quantity: ing.quantity,
          unitId: ing.unitId,
          wastagePercent: ing.wastagePercent,
          isPackaging: ing.isPackaging,
          notes: ing.notes,
        })),
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Version v${res.data.versionNumber} created and set as current.`);
      setNewVersionLabel("");
      setNewVersionNotes("");
      setSelectedVersionId(res.data.versionId);
      router.refresh();
    });
  }

  if (!activeVersion || !costing) {
    return <p className="text-sm text-[#4A281C]/60">No recipe versions found.</p>;
  }

  return (
    <div className="space-y-6">
      {/* Version Switcher & Interactive Scaler */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-[#4A281C]/15 bg-[#FFF4E3]/60 p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Label className="text-xs uppercase text-[#4A281C]/70">Recipe Version</Label>
            <select
              value={activeVersion.id}
              onChange={(e) => {
                const next = recipe.versions.find((v) => v.id === e.target.value);
                setSelectedVersionId(e.target.value);
                if (next) setTargetYield(String(Number(next.yieldQty)));
              }}
              className="h-9 rounded-md border border-[#4A281C]/20 bg-white px-3 text-sm text-[#4A281C]"
            >
              {recipe.versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.versionNumber} ({v.versionLabel || v.status})
                  {v.id === recipe.currentVersionId ? " — Current" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label className="flex items-center gap-1 text-xs uppercase text-[#4A281C]/70">
              <Calculator className="h-3.5 w-3.5" />
              Scale Output ({activeVersion.yieldUnitCode})
            </Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                step="1"
                min="1"
                value={targetYield}
                onChange={(e) => setTargetYield(e.target.value)}
                className="w-28 bg-white font-mono"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTargetYield(String(Number(activeVersion.yieldQty)))}
              >
                1× ({Number(activeVersion.yieldQty)})
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setTargetYield(String(Number(activeVersion.yieldQty) * 4))}
              >
                4× ({Number(activeVersion.yieldQty) * 4})
              </Button>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-[#4A281C]/65">Scale Factor</div>
          <div className="font-mono text-xl font-bold text-[#4A281C]">
            {Number(costing.scaleFactor).toFixed(2)}×
          </div>
        </div>
      </div>

      {/* Cost KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Scaled Batch Cost</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(costing.totalBatchCost)}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">
            Ing {formatINR(costing.ingredientCost)} · Pkg {formatINR(costing.packagingCost)}
          </div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Cost Per Unit</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(costing.costPerUnit)}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">
            Labor {formatINR(costing.laborCost)} · OH {formatINR(costing.overheadCost)}
          </div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Selling Price / Gross Profit</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">
            {costing.sellingPricePerUnit ? formatINR(costing.sellingPricePerUnit) : "—"}
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            {costing.grossProfitPerUnit ? `GP: ${formatINR(costing.grossProfitPerUnit)}/unit` : "Link a product to track GP"}
          </div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Gross Margin</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">
            {costing.grossMarginPercent ? `${costing.grossMarginPercent}%` : "—"}
          </div>
          <div className="mt-1 text-xs text-[#4A281C]/60">
            {costing.contributionMarginPerUnit ? `CM: ${formatINR(costing.contributionMarginPerUnit)}/unit` : "Contribution margin N/A"}
          </div>
        </div>
      </div>

      {/* Scaled Ingredient Breakdown */}
      <section className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <div className="border-b border-[#4A281C]/10 px-5 py-3 font-semibold text-[#4A281C]">
          Scaled Ingredient Breakdown ({Number(costing.scaledYieldQty)} {activeVersion.yieldUnitCode})
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FFF4E3]/50 text-xs uppercase text-[#4A281C]/70">
            <tr>
              <th className="px-4 py-2.5">Ingredient</th>
              <th className="px-4 py-2.5 text-right">Scaled Qty</th>
              <th className="px-4 py-2.5 text-right">Base Qty (incl. wastage)</th>
              <th className="px-4 py-2.5 text-right">Unit Cost</th>
              <th className="px-4 py-2.5 text-right">Line Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {costing.lines.map((line) => (
              <tr key={line.inventoryItemId + line.unitCode}>
                <td className="px-4 py-2.5 font-medium text-[#4A281C]">
                  {line.itemName}
                  {line.isPackaging && (
                    <Badge variant="outline" className="ml-2 text-[10px]">Packaging</Badge>
                  )}
                </td>
                <td className="px-4 py-2.5 text-right font-mono">
                  {Number(line.scaledQty)} {line.unitCode}
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-[#4A281C]/70">
                  {Number(line.effectiveBaseQty)} {line.baseUnitCode}
                </td>
                <td className="px-4 py-2.5 text-right font-mono">
                  {formatINR(line.unitCost)}/{line.baseUnitCode}
                </td>
                <td className="px-4 py-2.5 text-right font-mono font-medium">
                  {formatINR(line.lineCost)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {activeVersion.instructions && (
        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm space-y-2">
          <h2 className="font-semibold text-[#4A281C]">Baking Method & Parameters</h2>
          <div className="flex flex-wrap gap-3 text-xs text-[#4A281C]/70">
            {activeVersion.bakingTempC && <span>Temp: {activeVersion.bakingTempC}°C</span>}
            {activeVersion.bakingDurationMinutes != null && <span>Bake: {activeVersion.bakingDurationMinutes}m</span>}
            {activeVersion.coolingTimeMinutes != null && <span>Cool: {activeVersion.coolingTimeMinutes}m</span>}
            {activeVersion.shelfLifeHours != null && <span>Shelf life: {activeVersion.shelfLifeHours}h</span>}
          </div>
          <p className="whitespace-pre-wrap text-sm text-[#4A281C]/85">{activeVersion.instructions}</p>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {canManage && (
          <form onSubmit={handleCloneVersion} className="space-y-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 font-semibold text-[#4A281C]">
              <CopyPlus className="h-4 w-4 text-[#C58B55]" />
              Create New Version (preserves past history)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Version Label</Label>
                <Input placeholder={`v${recipe.versions.length + 1}.0`} value={newVersionLabel} onChange={(e) => setNewVersionLabel(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Labor Cost / Batch (₹)</Label>
                <Input type="number" step="0.01" value={newLaborCost} onChange={(e) => setNewLaborCost(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Overhead / Batch (₹)</Label>
                <Input type="number" step="0.01" value={newOverheadCost} onChange={(e) => setNewOverheadCost(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Change Notes</Label>
                <Input placeholder="e.g. Adjusted cocoa ratio" value={newVersionNotes} onChange={(e) => setNewVersionNotes(e.target.value)} />
              </div>
            </div>
            <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              Publish New Version
            </Button>
          </form>
        )}

        {canOverrideCost && (
          <form onSubmit={handleRecordOverride} className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm">
            <div className="flex items-center gap-2 font-semibold text-amber-900">
              <ShieldAlert className="h-4 w-4" />
              Audited Owner Cost Override
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Override Unit Cost (₹)</Label>
              <Input type="number" step="0.01" required value={overrideCost} onChange={(e) => setOverrideCost(e.target.value)} placeholder={costing.costPerUnit} className="bg-white" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Audit Reason *</Label>
              <Input required minLength={5} value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} placeholder="Explain why the calculated unit cost is overridden" className="bg-white" />
            </div>
            <Button type="submit" disabled={isPending} variant="outline" className="border-amber-400 text-amber-900">
              Record Audited Override
            </Button>
          </form>
        )}
      </div>

      {/* Immutable Snapshots & Overrides History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-semibold text-[#4A281C]">Historical Cost Snapshots</h3>
          {recipe.snapshots.length === 0 ? (
            <p className="text-xs text-[#4A281C]/60">
              Snapshots are automatically frozen when production batches complete.
            </p>
          ) : (
            <div className="divide-y divide-[#4A281C]/10 text-sm">
              {recipe.snapshots.map((s) => (
                <div key={s.id} className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-medium capitalize text-[#4A281C]">
                      {s.snapshotType.replace(/_/g, " ")}
                    </div>
                    <div className="text-xs text-[#4A281C]/60">
                      {formatISTDateTime(s.createdAt)} · Yield {Number(s.yieldQty)}
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-semibold text-[#4A281C]">{formatINR(s.costPerUnit)}/u</div>
                    <div className="text-xs text-[#4A281C]/60">Total {formatINR(s.totalBatchCost)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-semibold text-[#4A281C]">Cost Override Log</h3>
          {recipe.overrides.length === 0 ? (
            <p className="text-xs text-[#4A281C]/60">No manual cost overrides recorded.</p>
          ) : (
            <div className="divide-y divide-[#4A281C]/10 text-sm">
              {recipe.overrides.map((o) => (
                <div key={o.id} className="py-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[#4A281C]">
                      {formatINR(o.calculatedUnitCost)} → <strong>{formatINR(o.overriddenUnitCost)}</strong>
                    </span>
                    <span className="text-xs text-[#4A281C]/60">{formatISTDateTime(o.createdAt)}</span>
                  </div>
                  <div className="text-xs text-[#4A281C]/70">{o.reason}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
