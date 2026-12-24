"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { addUnitConversionAction, saveInventoryCategoryAction } from "../actions";
import type { InventoryCategoryRow, InventoryUnitRow, UnitConversionRow } from "../types";

interface Props {
  categories: InventoryCategoryRow[];
  units: InventoryUnitRow[];
  conversions: UnitConversionRow[];
  canManage: boolean;
}

export function InventoryCategoriesClient({
  categories,
  units,
  conversions,
  canManage,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [fromUnitId, setFromUnitId] = useState(units[0]?.id ?? "");
  const [toUnitId, setToUnitId] = useState(units[1]?.id ?? units[0]?.id ?? "");
  const [factor, setFactor] = useState("1");

  function handleAddCategory() {
    if (!name.trim()) return;
    startTransition(async () => {
      const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const res = await saveInventoryCategoryAction({
        name: name.trim(),
        slug,
        description: description.trim(),
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Inventory category added.");
      setName("");
      setDescription("");
      router.refresh();
    });
  }

  function handleAddConversion() {
    startTransition(async () => {
      const res = await addUnitConversionAction({
        fromUnitId,
        toUnitId,
        factor,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Unit conversion added.");
      setFactor("1");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-4 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-[#4A281C]">Inventory Categories</h2>
        {canManage && (
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="New category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 min-w-[160px]"
            />
            <Input
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="flex-1 min-w-[160px]"
            />
            <Button onClick={handleAddCategory} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              <Plus className="mr-1 h-4 w-4" />
              Add
            </Button>
          </div>
        )}
        <div className="divide-y divide-[#4A281C]/10">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <div className="font-medium text-[#4A281C]">{cat.name}</div>
                <div className="text-xs text-[#4A281C]/60">{cat.description || cat.slug}</div>
              </div>
              <Badge variant={cat.isActive ? "default" : "outline"} className={cat.isActive ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100" : ""}>
                {cat.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-[#4A281C]">Units & Conversions</h2>
        <div className="flex flex-wrap gap-1.5">
          {units.map((u) => (
            <Badge key={u.id} variant="outline" className="border-[#C58B55]/50 text-[#4A281C]">
              {u.code} · {u.name}
            </Badge>
          ))}
        </div>
        {canManage && (
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div>
              <Label className="text-xs">From Unit</Label>
              <select
                value={fromUnitId}
                onChange={(e) => setFromUnitId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">To Unit</Label>
              <select
                value={toUnitId}
                onChange={(e) => setToUnitId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Multiply Factor</Label>
              <div className="flex gap-1">
                <Input type="number" step="0.0001" value={factor} onChange={(e) => setFactor(e.target.value)} />
                <Button size="sm" onClick={handleAddConversion} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                  Add
                </Button>
              </div>
            </div>
          </div>
        )}
        <div className="divide-y divide-[#4A281C]/10 pt-2">
          {conversions.map((conv) => (
            <div key={conv.id} className="flex items-center justify-between py-2 text-sm">
              <span className="font-mono text-[#4A281C]">
                1 {conv.fromUnitCode} = {Number(conv.factor)} {conv.toUnitCode}
              </span>
              <span className="text-xs text-[#4A281C]/60">
                {conv.inventoryItemId ? "Item-specific" : "Global"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
