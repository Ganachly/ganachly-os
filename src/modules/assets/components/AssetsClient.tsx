"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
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
import { saveAssetAction } from "../actions";
import type {
  AssetCategory,
  AssetCondition,
  AssetRow,
  AssetStatus,
  DepreciationMethod,
} from "../types";

interface Props {
  assets: AssetRow[];
  defaultDate: string;
  canManage: boolean;
}

export function AssetsClient({ assets, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<AssetRow | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<AssetCategory>("oven");
  const [brandModel, setBrandModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(defaultDate);
  const [purchasePrice, setPurchasePrice] = useState("0");
  const [warrantyDate, setWarrantyDate] = useState("");
  const [condition, setCondition] = useState<AssetCondition>("good");
  const [status, setStatus] = useState<AssetStatus>("active");
  const [depMethod, setDepMethod] = useState<DepreciationMethod>("straight_line");
  const [lifeMonths, setLifeMonths] = useState("60");
  const [salvageValue, setSalvageValue] = useState("0");
  const [annualRate, setAnnualRate] = useState("15");
  const [nextMaint, setNextMaint] = useState("");
  const [notes, setNotes] = useState("");

  function openNew() {
    setEditing(null);
    setCode("");
    setName("");
    setCategory("oven");
    setBrandModel("");
    setSerialNumber("");
    setPurchaseDate(defaultDate);
    setPurchasePrice("0");
    setWarrantyDate("");
    setCondition("good");
    setStatus("active");
    setDepMethod("straight_line");
    setLifeMonths("60");
    setSalvageValue("0");
    setAnnualRate("15");
    setNextMaint("");
    setNotes("");
    setOpen(true);
  }

  function openEdit(a: AssetRow) {
    setEditing(a);
    setCode(a.assetCode);
    setName(a.name);
    setCategory(a.assetCategory);
    setBrandModel(a.brandModel);
    setSerialNumber(a.serialNumber);
    setPurchaseDate(a.purchaseDate);
    setPurchasePrice(a.purchasePrice);
    setWarrantyDate(a.warrantyExpiryDate ?? "");
    setCondition(a.condition);
    setStatus(a.status);
    setDepMethod(a.depreciationMethod);
    setLifeMonths(String(a.usefulLifeMonths));
    setSalvageValue(a.salvageValue);
    setAnnualRate(a.annualDepreciationRate);
    setNextMaint(a.nextMaintenanceDate ?? "");
    setNotes(a.notes);
    setOpen(true);
  }

  function handleSave() {
    startTransition(async () => {
      const res = await saveAssetAction({
        id: editing?.id,
        assetCode: code,
        name,
        assetCategory: category,
        brandModel,
        serialNumber,
        purchaseDate,
        purchasePrice,
        warrantyExpiryDate: warrantyDate || null,
        condition,
        status,
        depreciationMethod: depMethod,
        usefulLifeMonths: Number(lifeMonths || 60),
        salvageValue,
        annualDepreciationRate: Number(annualRate || 15),
        nextMaintenanceDate: nextMaint || null,
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(editing ? "Asset updated." : "Asset registered.");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {canManage && (
        <div className="flex justify-end">
          <Button onClick={openNew} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Plus className="mr-1.5 h-4 w-4" />
            Add Asset
          </Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Asset / Code</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Purchase Price</th>
              <th className="px-4 py-3 text-right">Book Value</th>
              <th className="px-4 py-3">Warranty / Next Service</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {assets.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No equipment or assets registered yet. Add your UNOX oven, mixers, chillers, or POS devices.
                </td>
              </tr>
            ) : (
              assets.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <Link href={`/assets/${a.id}`} className="font-medium text-[#4A281C] hover:underline">
                      {a.name}
                    </Link>
                    <div className="font-mono text-xs text-[#4A281C]/55">
                      {a.assetCode}
                      {a.brandModel ? ` · ${a.brandModel}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 capitalize text-xs text-[#4A281C]/80">
                    {a.assetCategory.replace(/_/g, " ")}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(a.purchasePrice)}</td>
                  <td className="px-4 py-3 text-right font-mono font-medium">{formatINR(a.currentBookValue)}</td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    <div>Warranty: {a.warrantyExpiryDate || "—"}</div>
                    <div>Service: {a.nextMaintenanceDate || "—"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        a.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : a.status === "under_maintenance"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-slate-100 text-slate-700"
                      }
                    >
                      {a.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <Button asChild size="sm" variant="ghost">
                      <Link href={`/assets/${a.id}`}>View</Link>
                    </Button>
                    {canManage && (
                      <Button size="sm" variant="ghost" onClick={() => openEdit(a)}>
                        Edit
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Asset" : "Register Equipment / Asset"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Asset Code *</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="AST-OVEN-01" />
            </div>
            <div className="space-y-1">
              <Label>Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="UNOX BakerLux Oven" />
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AssetCategory)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="oven">Oven</option>
                <option value="mixer">Mixer</option>
                <option value="refrigeration">Refrigeration</option>
                <option value="display">Display</option>
                <option value="furniture">Furniture</option>
                <option value="pos_hardware">POS Hardware</option>
                <option value="vehicle">Vehicle</option>
                <option value="kitchen_equipment">Kitchen Equipment</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Brand / Model</Label>
              <Input value={brandModel} onChange={(e) => setBrandModel(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Serial Number</Label>
              <Input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Purchase Date</Label>
              <Input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Purchase Price (₹)</Label>
              <Input type="number" step="0.01" min="0" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Warranty Expiry</Label>
              <Input type="date" value={warrantyDate} onChange={(e) => setWarrantyDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Condition</Label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as AssetCondition)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="needs_repair">Needs Repair</option>
                <option value="disposed">Disposed</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AssetStatus)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="under_maintenance">Under Maintenance</option>
                <option value="retired">Retired</option>
                <option value="disposed">Disposed</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Depreciation Method</Label>
              <select
                value={depMethod}
                onChange={(e) => setDepMethod(e.target.value as DepreciationMethod)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="straight_line">Straight Line (SLM)</option>
                <option value="wdv">Written-Down Value (WDV)</option>
                <option value="none">None</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Useful Life (months)</Label>
              <Input type="number" min="1" value={lifeMonths} onChange={(e) => setLifeMonths(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Salvage Value (₹)</Label>
              <Input type="number" step="0.01" min="0" value={salvageValue} onChange={(e) => setSalvageValue(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>WDV Annual Rate (%)</Label>
              <Input type="number" step="0.1" min="0" max="100" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Next Maintenance Date</Label>
              <Input type="date" value={nextMaint} onChange={(e) => setNextMaint(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Notes</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Asset"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
