"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Loader2, Search, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/decimal";
import {
  createProductAction,
  toggleProductAvailabilityAction,
} from "../actions";
import type { ProductCategoryRow, ProductRow } from "../types";

export function ProductsCatalog({
  products,
  categories,
  canManage,
}: {
  products: ProductRow[];
  categories: ProductCategoryRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    categoryId: categories[0]?.id ?? "",
    sellingPrice: "",
    costPrice: "0.00",
    gstRatePercent: "5.00",
    taxInclusive: true,
    hsnSacCode: "",
    unit: "pcs",
    isEggless: true,
    isCustomizable: false,
    isSeasonal: false,
    isBundle: false,
    status: "active" as const,
  });

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q);
    const matchCat = catFilter === "all" || p.categoryId === catFilter;
    return matchSearch && matchCat;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await createProductAction(form);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Product added to catalogue.");
      setOpen(false);
      setForm((s) => ({ ...s, name: "", sku: "", sellingPrice: "" }));
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (product: ProductRow) => {
    const res = await toggleProductAvailabilityAction(
      product.id,
      !product.isAvailable
    );
    if (!res.ok) {
      toast.error(res.error.message);
      return;
    }
    toast.success(
      product.isAvailable ? "Marked unavailable." : "Marked available."
    );
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center gap-3 justify-between">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
              <Input
                className="pl-9"
                placeholder="Search products or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              aria-label="Filter by category"
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {canManage ? (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>New Bakery Product</DialogTitle>
                  <DialogDescription>
                    GST rates, prices, and availability remain fully editable.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreate} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1 sm:col-span-2">
                      <Label htmlFor="prod-name">Product Name</Label>
                      <Input
                        id="prod-name"
                        required
                        placeholder="e.g. Walnut Brownie Box (9 pcs)"
                        value={form.name}
                        onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="prod-sku">SKU</Label>
                      <Input
                        id="prod-sku"
                        required
                        placeholder="BRW-WAL-9"
                        value={form.sku}
                        onChange={(e) => setForm((s) => ({ ...s, sku: e.target.value.toUpperCase() }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="prod-cat">Category</Label>
                      <select
                        id="prod-cat"
                        value={form.categoryId}
                        onChange={(e) => setForm((s) => ({ ...s, categoryId: e.target.value }))}
                        className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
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
                      <Label htmlFor="prod-price">Selling Price (₹)</Label>
                      <Input
                        id="prod-price"
                        required
                        placeholder="450.00"
                        value={form.sellingPrice}
                        onChange={(e) => setForm((s) => ({ ...s, sellingPrice: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="prod-cost">Cost Price (₹)</Label>
                      <Input
                        id="prod-cost"
                        placeholder="180.00"
                        value={form.costPrice}
                        onChange={(e) => setForm((s) => ({ ...s, costPrice: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="prod-gst">GST Rate (%)</Label>
                      <Input
                        id="prod-gst"
                        value={form.gstRatePercent}
                        onChange={(e) => setForm((s) => ({ ...s, gstRatePercent: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="prod-hsn">HSN/SAC Code</Label>
                      <Input
                        id="prod-hsn"
                        placeholder="1905"
                        value={form.hsnSacCode}
                        onChange={(e) => setForm((s) => ({ ...s, hsnSacCode: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.taxInclusive}
                        onChange={(e) => setForm((s) => ({ ...s, taxInclusive: e.target.checked }))}
                        className="accent-[#4A281C]"
                      />
                      Price includes GST
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isEggless}
                        onChange={(e) => setForm((s) => ({ ...s, isEggless: e.target.checked }))}
                        className="accent-[#4A281C]"
                      />
                      Eggless
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isCustomizable}
                        onChange={(e) => setForm((s) => ({ ...s, isCustomizable: e.target.checked }))}
                        className="accent-[#4A281C]"
                      />
                      Customisable
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isBundle}
                        onChange={(e) => setForm((s) => ({ ...s, isBundle: e.target.checked }))}
                        className="accent-[#4A281C]"
                      />
                      Bundle / Combo
                    </label>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" size="sm" disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      Create Product
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No products yet. Add your first bakery product to start taking orders and POS bills.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-cream-soft/40 text-left text-xs uppercase text-cocoa-muted">
                    <th className="py-2.5 pl-4 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4 text-right">Price</th>
                    <th className="py-2.5 pr-4">GST</th>
                    <th className="py-2.5 pr-4">Availability</th>
                    <th className="py-2.5 pr-4 text-right">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-sand-soft/25">
                      <td className="py-3 pl-4 pr-4">
                        <p className="font-medium text-foreground">{p.name}</p>
                        <p className="text-xs font-mono text-muted-foreground">{p.sku}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {p.categoryName}
                      </td>
                      <td className="py-3 pr-4 text-right font-medium tabular-nums">
                        {formatINR(p.sellingPrice)}
                      </td>
                      <td className="py-3 pr-4 text-xs tabular-nums">
                        {p.gstRatePercent}% {p.taxInclusive ? "(incl.)" : "(excl.)"}
                      </td>
                      <td className="py-3 pr-4">
                        {canManage ? (
                          <button
                            type="button"
                            onClick={() => void handleToggle(p)}
                            className="cursor-pointer"
                          >
                            <Badge variant={p.isAvailable ? "success" : "secondary"}>
                              {p.isAvailable ? "Available" : "Paused"}
                            </Badge>
                          </button>
                        ) : (
                          <Badge variant={p.isAvailable ? "success" : "secondary"}>
                            {p.isAvailable ? "Available" : "Paused"}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/products/${p.id}`}>
                            Open
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
