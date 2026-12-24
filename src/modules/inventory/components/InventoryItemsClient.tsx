"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, AlertTriangle, PackagePlus, ArrowUpDown } from "lucide-react";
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
import { postStockMovementAction, saveInventoryItemAction } from "../actions";
import type {
  InventoryCategoryRow,
  InventoryItemRow,
  InventoryItemType,
  InventoryUnitRow,
} from "../types";

const ITEM_TYPE_LABELS: Record<InventoryItemType, string> = {
  raw_material: "Raw Material",
  dairy: "Dairy",
  chocolate: "Chocolate",
  dry_ingredient: "Dry Ingredient",
  fruit: "Fruit & Filling",
  packaging: "Packaging",
  consumable: "Consumable",
  semi_finished: "Semi-Finished",
  finished_good: "Finished Good",
};

interface Props {
  items: InventoryItemRow[];
  categories: InventoryCategoryRow[];
  units: InventoryUnitRow[];
  canReceive: boolean;
  canIssue: boolean;
  canAdjust: boolean;
}

export function InventoryItemsClient({
  items,
  categories,
  units,
  canReceive,
  canIssue,
  canAdjust,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItemRow | null>(null);

  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [moveItem, setMoveItem] = useState<InventoryItemRow | null>(null);
  const [moveType, setMoveType] = useState<"receipt" | "issue" | "adjustment_in" | "adjustment_out">("receipt");

  // Item form state
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [itemType, setItemType] = useState<InventoryItemType>("raw_material");
  const [baseUnitId, setBaseUnitId] = useState(units[0]?.id ?? "");
  const [reorderLevel, setReorderLevel] = useState("0");
  const [minStock, setMinStock] = useState("0");
  const [gstRatePercent, setGstRatePercent] = useState("0");
  const [storageLocation, setStorageLocation] = useState("");
  const [trackExpiry, setTrackExpiry] = useState(false);

  // Movement form state
  const [moveQty, setMoveQty] = useState("");
  const [moveUnitId, setMoveUnitId] = useState("");
  const [moveCost, setMoveCost] = useState("");
  const [moveBatchNo, setMoveBatchNo] = useState("");
  const [moveExpiry, setMoveExpiry] = useState("");
  const [moveReason, setMoveReason] = useState("");

  function openNewItem() {
    setEditingItem(null);
    setName("");
    setSku("");
    setCategoryId(categories[0]?.id ?? "");
    setItemType("raw_material");
    setBaseUnitId(units.find((u) => u.code === "g")?.id ?? units[0]?.id ?? "");
    setReorderLevel("0");
    setMinStock("0");
    setGstRatePercent("0");
    setStorageLocation("");
    setTrackExpiry(false);
    setItemDialogOpen(true);
  }

  function openEditItem(item: InventoryItemRow) {
    setEditingItem(item);
    setName(item.name);
    setSku(item.sku);
    setCategoryId(item.categoryId ?? "");
    setItemType(item.itemType);
    setBaseUnitId(item.baseUnitId);
    setReorderLevel(Number(item.reorderLevel).toString());
    setMinStock(Number(item.minStock).toString());
    setGstRatePercent(Number(item.gstRatePercent).toString());
    setStorageLocation(item.storageLocation);
    setTrackExpiry(item.trackExpiry);
    setItemDialogOpen(true);
  }

  function openQuickMove(item: InventoryItemRow, type: "receipt" | "issue") {
    setMoveItem(item);
    setMoveType(type);
    setMoveQty("");
    setMoveUnitId(item.baseUnitId);
    setMoveCost(Number(item.lastPurchaseCost) > 0 ? Number(item.lastPurchaseCost).toString() : "");
    setMoveBatchNo("");
    setMoveExpiry("");
    setMoveReason(type === "receipt" ? "Stock receipt" : "Kitchen issue");
    setMoveDialogOpen(true);
  }

  function handleSaveItem() {
    startTransition(async () => {
      const res = await saveInventoryItemAction({
        id: editingItem?.id,
        categoryId: categoryId || "",
        name,
        sku,
        itemType,
        baseUnitId,
        reorderLevel: reorderLevel || "0",
        minStock: minStock || "0",
        gstRatePercent: gstRatePercent || "0",
        storageLocation,
        trackBatches: true,
        trackExpiry,
        isActive: true,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(editingItem ? "Inventory item updated." : "Inventory item created.");
      setItemDialogOpen(false);
      router.refresh();
    });
  }

  function handlePostMovement() {
    if (!moveItem) return;
    startTransition(async () => {
      const res = await postStockMovementAction({
        inventoryItemId: moveItem.id,
        movementType: moveType,
        quantity: moveQty,
        unitId: moveUnitId || moveItem.baseUnitId,
        unitCost: moveType === "receipt" || moveType === "adjustment_in" ? moveCost : "",
        batchNumber: moveBatchNo,
        expiryDate: moveExpiry || "",
        reason: moveReason,
        idempotencyKey: `ui_${moveItem.id}_${Date.now()}`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(
        res.data.duplicate
          ? "Movement already recorded (idempotent replay)."
          : `Stock updated. New balance: ${Number(res.data.balanceAfter)} ${moveItem.baseUnitCode}`
      );
      setMoveDialogOpen(false);
      router.refresh();
    });
  }

  const filtered = items.filter((item) => {
    if (categoryFilter !== "all" && item.categoryId !== categoryFilter) return false;
    if (typeFilter !== "all" && item.itemType !== typeFilter) return false;
    if (lowStockOnly && !item.isLowStock) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.storageLocation.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A281C]/50" />
            <Input
              placeholder="Search name, SKU, shelf..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-md border border-[#4A281C]/20 bg-white px-3 text-sm text-[#4A281C]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-md border border-[#4A281C]/20 bg-white px-3 text-sm text-[#4A281C]"
          >
            <option value="all">All Types</option>
            {Object.entries(ITEM_TYPE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Button
            variant={lowStockOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setLowStockOnly((v) => !v)}
            className={lowStockOnly ? "bg-amber-600 hover:bg-amber-700 text-white" : ""}
          >
            <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
            Low Stock
          </Button>
        </div>
        {canReceive && (
          <Button onClick={openNewItem} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Plus className="mr-1.5 h-4 w-4" />
            Add Inventory Item
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Item / SKU</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">On Hand</th>
              <th className="px-4 py-3 text-right">Reserved</th>
              <th className="px-4 py-3 text-right">Avg Cost</th>
              <th className="px-4 py-3 text-right">Stock Value</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No inventory items found. Add your raw materials, packaging, or finished goods to begin FEFO tracking.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#FFF4E3]/30">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{item.name}</div>
                    <div className="text-xs text-[#4A281C]/60">
                      {item.sku} · {item.categoryName}
                      {item.storageLocation ? ` · ${item.storageLocation}` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="border-[#C58B55]/40 text-[#4A281C]">
                      {ITEM_TYPE_LABELS[item.itemType]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium">
                    {Number(item.currentQty).toLocaleString("en-IN", { maximumFractionDigits: 3 })}{" "}
                    <span className="text-xs text-[#4A281C]/60">{item.baseUnitCode}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[#4A281C]/70">
                    {Number(item.reservedQty).toLocaleString("en-IN", { maximumFractionDigits: 3 })}{" "}
                    <span className="text-xs">{item.baseUnitCode}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {formatINR(item.avgUnitCost)}/{item.baseUnitCode}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-medium text-[#4A281C]">
                    {formatINR(item.stockValue)}
                  </td>
                  <td className="px-4 py-3">
                    {item.isLowStock ? (
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Low Stock</Badge>
                    ) : (
                      <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Healthy</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {canReceive && (
                        <Button size="sm" variant="outline" onClick={() => openQuickMove(item, "receipt")}>
                          <PackagePlus className="mr-1 h-3.5 w-3.5" />
                          In
                        </Button>
                      )}
                      {canIssue && (
                        <Button size="sm" variant="outline" onClick={() => openQuickMove(item, "issue")}>
                          <ArrowUpDown className="mr-1 h-3.5 w-3.5" />
                          Out
                        </Button>
                      )}
                      {(canReceive || canAdjust) && (
                        <Button size="sm" variant="ghost" onClick={() => openEditItem(item)}>
                          Edit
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

      {/* Add / Edit Item Dialog */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Inventory Item" : "New Inventory Item"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="col-span-2 space-y-1">
              <Label>Item Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Belgian Dark Couverture 54%" />
            </div>
            <div className="space-y-1">
              <Label>SKU *</Label>
              <Input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="e.g. ING-CHOC-01" />
            </div>
            <div className="space-y-1">
              <Label>Base Unit *</Label>
              <select
                value={baseUnitId}
                onChange={(e) => setBaseUnitId(e.target.value)}
                disabled={Boolean(editingItem)}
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
              <Label>Category</Label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
              >
                <option value="">Uncategorised</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Item Type</Label>
              <select
                value={itemType}
                onChange={(e) => setItemType(e.target.value as InventoryItemType)}
                className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
              >
                {Object.entries(ITEM_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Reorder Level</Label>
              <Input type="number" step="0.01" value={reorderLevel} onChange={(e) => setReorderLevel(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>GST Rate (%)</Label>
              <Input type="number" step="0.01" value={gstRatePercent} onChange={(e) => setGstRatePercent(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Storage Location</Label>
              <Input value={storageLocation} onChange={(e) => setStorageLocation(e.target.value)} placeholder="e.g. Dry Rack A / Chiller 2" />
            </div>
            <label className="col-span-2 flex items-center gap-2 text-sm text-[#4A281C]">
              <input type="checkbox" checked={trackExpiry} onChange={(e) => setTrackExpiry(e.target.checked)} />
              Track expiry dates (recommended for dairy, fillings, finished goods)
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setItemDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveItem} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Receive / Issue Dialog */}
      <Dialog open={moveDialogOpen} onOpenChange={setMoveDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {moveType === "receipt" ? "Receive Stock" : "Issue Stock"} — {moveItem?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Quantity *</Label>
                <Input type="number" step="0.001" value={moveQty} onChange={(e) => setMoveQty(e.target.value)} placeholder="0.00" />
              </div>
              <div className="space-y-1">
                <Label>Unit</Label>
                <select
                  value={moveUnitId}
                  onChange={(e) => setMoveUnitId(e.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.code} ({u.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {moveType === "receipt" && (
              <>
                <div className="space-y-1">
                  <Label>Unit Cost per base unit (₹ / {moveItem?.baseUnitCode})</Label>
                  <Input type="number" step="0.01" value={moveCost} onChange={(e) => setMoveCost(e.target.value)} placeholder="e.g. 0.85" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Batch No. (optional)</Label>
                    <Input value={moveBatchNo} onChange={(e) => setMoveBatchNo(e.target.value)} placeholder="Auto if blank" />
                  </div>
                  <div className="space-y-1">
                    <Label>Expiry Date</Label>
                    <Input type="date" value={moveExpiry} onChange={(e) => setMoveExpiry(e.target.value)} />
                  </div>
                </div>
              </>
            )}
            <div className="space-y-1">
              <Label>Reason / Reference</Label>
              <Input value={moveReason} onChange={(e) => setMoveReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMoveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handlePostMovement} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Posting..." : moveType === "receipt" ? "Post Receipt" : "Post FEFO Issue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
