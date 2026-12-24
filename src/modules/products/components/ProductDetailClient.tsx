"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import {
  addAddonAction,
  addBundleItemAction,
  addVariantAction,
  updateProductPriceAction,
} from "../actions";
import type { ProductDetailData, ProductRow } from "../types";

export function ProductDetailClient({
  detail,
  allProducts,
  canManage,
}: {
  detail: ProductDetailData;
  allProducts: ProductRow[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { product, variants, addons, bundleItems, priceHistory } = detail;
  const [busy, setBusy] = useState(false);

  const [variant, setVariant] = useState({ name: "", sku: "", priceOverride: "", weightGrams: "" });
  const [addon, setAddon] = useState({ name: "", price: "0.00" });
  const [bundleComp, setBundleComp] = useState({ componentProductId: "", quantity: "1" });
  const [priceForm, setPriceForm] = useState({
    newPrice: product.sellingPrice,
    gstRatePercent: product.gstRatePercent,
    reason: "",
  });

  const handleVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addVariantAction({ ...variant, productId: product.id });
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Variant added.");
      setVariant({ name: "", sku: "", priceOverride: "", weightGrams: "" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleAddon = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addAddonAction({ ...addon, productId: product.id });
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Add-on added.");
      setAddon({ name: "", price: "0.00" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await addBundleItemAction({
        bundleProductId: product.id,
        ...bundleComp,
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Bundle component added.");
      setBundleComp({ componentProductId: "", quantity: "1" });
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handlePriceUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await updateProductPriceAction({
        productId: product.id,
        ...priceForm,
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Price updated and logged in immutable history.");
      setPriceForm((s) => ({ ...s, reason: "" }));
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const otherProducts = allProducts.filter((p) => p.id !== product.id);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardDescription>Selling Price</CardDescription></CardHeader>
          <CardContent><p className="text-xl font-bold tabular-nums">{formatINR(product.sellingPrice)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Cost Price</CardDescription></CardHeader>
          <CardContent><p className="text-xl font-bold tabular-nums">{formatINR(product.costPrice)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>GST Rate</CardDescription></CardHeader>
          <CardContent><p className="text-xl font-bold tabular-nums">{product.gstRatePercent}%</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Attributes</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap gap-1">
            {product.isEggless ? <Badge variant="success">Eggless</Badge> : null}
            {product.isBundle ? <Badge variant="caramel">Bundle</Badge> : null}
            {product.isCustomizable ? <Badge variant="secondary">Custom</Badge> : null}
          </CardContent>
        </Card>
      </div>

      {canManage ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Update Price (Audited History)</CardTitle>
            <CardDescription>Past order prices remain frozen and unchanged.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePriceUpdate} className="grid gap-3 sm:grid-cols-4 items-end">
              <div className="space-y-1">
                <Label>New Price (₹)</Label>
                <Input value={priceForm.newPrice} onChange={(e) => setPriceForm((s) => ({ ...s, newPrice: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>GST Rate (%)</Label>
                <Input value={priceForm.gstRatePercent} onChange={(e) => setPriceForm((s) => ({ ...s, gstRatePercent: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>Reason</Label>
                <Input required placeholder="e.g. Cocoa cost increase" value={priceForm.reason} onChange={(e) => setPriceForm((s) => ({ ...s, reason: e.target.value }))} />
              </div>
              <Button type="submit" size="sm" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Price
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Variants ({variants.length})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {variants.map((v) => (
              <div key={v.id} className="flex justify-between rounded-lg border border-border px-3 py-2 text-sm">
                <span>
                  <span className="font-medium">{v.name}</span>
                  <span className="block text-xs font-mono text-muted-foreground">{v.sku}</span>
                </span>
                <span className="tabular-nums font-medium">
                  {v.priceOverride ? formatINR(v.priceOverride) : "Base"}
                </span>
              </div>
            ))}
            {canManage ? (
              <form onSubmit={handleVariant} className="grid gap-2 pt-2 sm:grid-cols-2">
                <Input required placeholder="Variant name (e.g. 500g)" value={variant.name} onChange={(e) => setVariant((s) => ({ ...s, name: e.target.value }))} />
                <Input required placeholder="SKU (e.g. CAKE-500G)" value={variant.sku} onChange={(e) => setVariant((s) => ({ ...s, sku: e.target.value }))} />
                <Input placeholder="Price override ₹" value={variant.priceOverride} onChange={(e) => setVariant((s) => ({ ...s, priceOverride: e.target.value }))} />
                <Button type="submit" size="sm" variant="outline" disabled={busy}>
                  <Plus className="h-3.5 w-3.5" /> Add Variant
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Add-ons ({addons.length})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {addons.map((a) => (
              <div key={a.id} className="flex justify-between rounded-lg border border-border px-3 py-2 text-sm">
                <span>{a.name}</span>
                <span className="tabular-nums font-medium">{formatINR(a.price)}</span>
              </div>
            ))}
            {canManage ? (
              <form onSubmit={handleAddon} className="flex gap-2 pt-2">
                <Input required placeholder="Add-on (e.g. Extra Nutella)" value={addon.name} onChange={(e) => setAddon((s) => ({ ...s, name: e.target.value }))} />
                <Input className="w-28" placeholder="₹" value={addon.price} onChange={(e) => setAddon((s) => ({ ...s, price: e.target.value }))} />
                <Button type="submit" size="sm" variant="outline" disabled={busy}>
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {product.isBundle ? (
        <Card>
          <CardHeader><CardTitle className="text-sm">Bundle Components ({bundleItems.length})</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {bundleItems.map((b) => (
              <div key={b.id} className="flex justify-between rounded-lg border border-border px-3 py-2 text-sm">
                <span>{b.componentName} ({b.componentSku})</span>
                <span className="font-mono tabular-nums">× {b.quantity}</span>
              </div>
            ))}
            {canManage ? (
              <form onSubmit={handleBundle} className="flex gap-2">
                <select
                  required
                  value={bundleComp.componentProductId}
                  onChange={(e) => setBundleComp((s) => ({ ...s, componentProductId: e.target.value }))}
                  className="flex-1 h-9 rounded-lg border border-input bg-card px-3 text-sm"
                >
                  <option value="">Select component product...</option>
                  {otherProducts.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
                <Input className="w-24" placeholder="Qty" value={bundleComp.quantity} onChange={(e) => setBundleComp((s) => ({ ...s, quantity: e.target.value }))} />
                <Button type="submit" size="sm" variant="outline" disabled={busy}>Add</Button>
              </form>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader><CardTitle className="text-sm">Immutable Price History</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2 text-xs">
            {priceHistory.map((h) => (
              <div key={h.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-border px-3 py-2">
                <span>
                  {h.oldPrice ? `${formatINR(h.oldPrice)} → ` : "Initial "}
                  <strong className="tabular-nums">{formatINR(h.newPrice)}</strong>
                  {h.reason ? ` · ${h.reason}` : ""}
                </span>
                <span className="font-mono text-muted-foreground">
                  {new Date(h.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
