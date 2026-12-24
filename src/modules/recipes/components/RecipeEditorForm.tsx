"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRecipeAction } from "../actions";

interface ItemOption {
  id: string;
  name: string;
  sku: string;
  baseUnitId: string;
  baseUnitCode: string;
}

interface UnitOption {
  id: string;
  code: string;
  name: string;
}

interface ProductOption {
  id: string;
  name: string;
}

interface IngredientDraft {
  inventoryItemId: string;
  quantity: string;
  unitId: string;
  wastagePercent: string;
  isPackaging: boolean;
}

interface Props {
  items: ItemOption[];
  units: UnitOption[];
  products: ProductOption[];
}

export function RecipeEditorForm({ items, units, products }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [productId, setProductId] = useState("");
  const [description, setDescription] = useState("");
  const [yieldQty, setYieldQty] = useState("9");
  const [yieldUnitId, setYieldUnitId] = useState(
    units.find((u) => u.code === "pcs")?.id ?? units[0]?.id ?? ""
  );
  const [portionSize, setPortionSize] = useState("");
  const [bakingTempC, setBakingTempC] = useState("180");
  const [bakingDurationMinutes, setBakingDurationMinutes] = useState("25");
  const [coolingTimeMinutes, setCoolingTimeMinutes] = useState("30");
  const [laborCostPerBatch, setLaborCostPerBatch] = useState("0");
  const [packagingCostPerBatch, setPackagingCostPerBatch] = useState("0");
  const [overheadCostPerBatch, setOverheadCostPerBatch] = useState("0");
  const [shelfLifeHours, setShelfLifeHours] = useState("72");
  const [storageInstructions, setStorageInstructions] = useState("");
  const [instructions, setInstructions] = useState("");

  const [ingredients, setIngredients] = useState<IngredientDraft[]>([
    {
      inventoryItemId: items[0]?.id ?? "",
      quantity: "100",
      unitId: items[0]?.baseUnitId ?? units[0]?.id ?? "",
      wastagePercent: "0",
      isPackaging: false,
    },
  ]);

  function addIngredientRow() {
    setIngredients((prev) => [
      ...prev,
      {
        inventoryItemId: items[0]?.id ?? "",
        quantity: "",
        unitId: items[0]?.baseUnitId ?? units[0]?.id ?? "",
        wastagePercent: "0",
        isPackaging: false,
      },
    ]);
  }

  function updateRow(idx: number, patch: Partial<IngredientDraft>) {
    setIngredients((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  }

  function removeRow(idx: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createRecipeAction({
        name,
        code,
        productId: productId || "",
        description,
        versionLabel: "v1.0",
        yieldQty,
        yieldUnitId,
        portionSize,
        instructions,
        bakingTempC: bakingTempC || "",
        bakingDurationMinutes: bakingDurationMinutes ? Number(bakingDurationMinutes) : null,
        coolingTimeMinutes: coolingTimeMinutes ? Number(coolingTimeMinutes) : null,
        laborCostPerBatch: laborCostPerBatch || "0",
        packagingCostPerBatch: packagingCostPerBatch || "0",
        overheadCostPerBatch: overheadCostPerBatch || "0",
        shelfLifeHours: shelfLifeHours ? Number(shelfLifeHours) : null,
        storageInstructions,
        ingredients,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Recipe created.");
      router.push(`/recipes/${res.data.recipeId}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-base font-semibold text-[#4A281C]">Recipe Identity & Yield</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <Label>Recipe Name *</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Classic Eggless Fudge Brownie" />
          </div>
          <div className="space-y-1">
            <Label>Recipe Code *</Label>
            <Input required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. RCP-BRW-01" />
          </div>
          <div className="space-y-1">
            <Label>Linked Product</Label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
            >
              <option value="">None / Sub-recipe</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Batch Yield Qty *</Label>
            <Input type="number" step="0.01" required value={yieldQty} onChange={(e) => setYieldQty(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Yield Unit *</Label>
            <select
              value={yieldUnitId}
              onChange={(e) => setYieldUnitId(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.code})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label>Portion Size</Label>
            <Input value={portionSize} onChange={(e) => setPortionSize(e.target.value)} placeholder="e.g. 80g square" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 space-y-1">
            <Label>Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short summary of this formulation" />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#4A281C]">Ingredients & Packaging</h2>
          <Button type="button" variant="outline" size="sm" onClick={addIngredientRow}>
            <Plus className="mr-1 h-3.5 w-3.5" />
            Add Line
          </Button>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-amber-800">
            No inventory items exist yet. Add raw materials under Inventory → Items first so recipe costing can link to real stock costs.
          </p>
        ) : (
          <div className="space-y-2.5">
            {ingredients.map((row, idx) => (
              <div key={idx} className="grid gap-2 rounded-lg border border-[#4A281C]/10 bg-[#FFF4E3]/30 p-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-4 space-y-1">
                  <Label className="text-xs">Item</Label>
                  <select
                    value={row.inventoryItemId}
                    onChange={(e) => {
                      const found = items.find((i) => i.id === e.target.value);
                      updateRow(idx, {
                        inventoryItemId: e.target.value,
                        unitId: found?.baseUnitId ?? row.unitId,
                      });
                    }}
                    className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
                  >
                    {items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.name} ({it.sku})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Qty *</Label>
                  <Input
                    type="number"
                    step="0.001"
                    required
                    value={row.quantity}
                    onChange={(e) => updateRow(idx, { quantity: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Unit</Label>
                  <select
                    value={row.unitId}
                    onChange={(e) => updateRow(idx, { unitId: e.target.value })}
                    className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
                  >
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs">Wastage %</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={row.wastagePercent}
                    onChange={(e) => updateRow(idx, { wastagePercent: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-1 flex items-center gap-1 pb-2">
                  <input
                    type="checkbox"
                    checked={row.isPackaging}
                    onChange={(e) => updateRow(idx, { isPackaging: e.target.checked })}
                    title="Packaging item"
                  />
                  <span className="text-xs text-[#4A281C]/70">Pkg</span>
                </div>
                <div className="sm:col-span-1 flex justify-end pb-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={ingredients.length <= 1}
                    onClick={() => removeRow(idx)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-base font-semibold text-[#4A281C]">Baking Parameters & Batch Costs</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1">
            <Label>Labor Cost / Batch (₹)</Label>
            <Input type="number" step="0.01" value={laborCostPerBatch} onChange={(e) => setLaborCostPerBatch(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Extra Packaging Cost / Batch (₹)</Label>
            <Input type="number" step="0.01" value={packagingCostPerBatch} onChange={(e) => setPackagingCostPerBatch(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Electricity & Overhead / Batch (₹)</Label>
            <Input type="number" step="0.01" value={overheadCostPerBatch} onChange={(e) => setOverheadCostPerBatch(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Baking Temp (°C)</Label>
            <Input type="number" value={bakingTempC} onChange={(e) => setBakingTempC(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Bake Time (mins)</Label>
            <Input type="number" value={bakingDurationMinutes} onChange={(e) => setBakingDurationMinutes(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Cooling Time (mins)</Label>
            <Input type="number" value={coolingTimeMinutes} onChange={(e) => setCoolingTimeMinutes(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Shelf Life (hours)</Label>
            <Input type="number" value={shelfLifeHours} onChange={(e) => setShelfLifeHours(e.target.value)} />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label>Storage Instructions</Label>
            <Input value={storageInstructions} onChange={(e) => setStorageInstructions(e.target.value)} placeholder="e.g. Store airtight at 18–22°C" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 space-y-1">
            <Label>Preparation Instructions</Label>
            <textarea
              rows={4}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-md border border-input bg-white p-3 text-sm"
              placeholder="Step-by-step mixing, baking and finishing method..."
            />
          </div>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending || items.length === 0}
        className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]"
      >
        {isPending ? "Creating Recipe..." : "Create Recipe v1.0"}
      </Button>
    </form>
  );
}
