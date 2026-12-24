"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { saveTaxRateAction } from "../actions";
import type { TaxRateRow } from "../types";

interface Props {
  rates: TaxRateRow[];
  canManage: boolean;
}

export function TaxRatesClient({ rates, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [hsnSacCode, setHsnSacCode] = useState("");
  const [ratePercent, setRatePercent] = useState("5");
  const [effectiveFrom, setEffectiveFrom] = useState("2026-04-01");
  const [supplyCategory, setSupplyCategory] = useState<"goods" | "services">("goods");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveTaxRateAction({
        name,
        hsnSacCode,
        ratePercent,
        effectiveFrom,
        supplyCategory,
        isActive: true,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Effective-dated tax slab saved.");
      setName("");
      setHsnSacCode("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && (
        <form onSubmit={handleAdd} className="grid gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm sm:grid-cols-6 sm:items-end">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs">Slab Name *</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cakes HSN 1905 (18%)" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">HSN / SAC</Label>
            <Input value={hsnSacCode} onChange={(e) => setHsnSacCode(e.target.value)} placeholder="1905" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Rate (%) *</Label>
            <Input type="number" step="0.01" min="0" max="100" required value={ratePercent} onChange={(e) => setRatePercent(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Effective From</Label>
            <Input type="date" required value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} />
          </div>
          <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
            <Plus className="mr-1 h-4 w-4" /> Add
          </Button>
          <div className="sm:col-span-2">
            <select
              value={supplyCategory}
              onChange={(e) => setSupplyCategory(e.target.value as "goods" | "services")}
              className="h-9 w-full rounded-md border border-input bg-white px-2 text-sm"
            >
              <option value="goods">Goods (HSN)</option>
              <option value="services">Services (SAC)</option>
            </select>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Slab Name</th>
              <th className="px-4 py-3">HSN / SAC</th>
              <th className="px-4 py-3 text-right">Rate</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Effective From</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {rates.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <div className="font-medium text-[#4A281C]">{r.name}</div>
                  {r.notes && <div className="text-xs text-[#4A281C]/60">{r.notes}</div>}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{r.hsnSacCode || "—"}</td>
                <td className="px-4 py-3 text-right font-mono font-semibold">{Number(r.ratePercent)}%</td>
                <td className="px-4 py-3 capitalize text-xs">{r.supplyCategory}</td>
                <td className="px-4 py-3 text-xs">{r.effectiveFrom}</td>
                <td className="px-4 py-3">
                  {r.isDefault && <Badge className="mr-1 bg-[#C58B55]/20 text-[#4A281C]">Default</Badge>}
                  <Badge className={r.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}>
                    {r.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
