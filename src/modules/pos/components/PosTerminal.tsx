"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Minus,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addMoney, formatINR, mulMoney, subMoney } from "@/lib/decimal";
import {
  cachePosProducts,
  createIndexedDBQueueAdapter,
  enqueueOfflineSale,
  flushOfflineQueue,
  loadCachedPosProducts,
} from "../offline-db";
import type {
  OfflineQueuedSale,
  PaymentMethod,
  PosPaymentLeg,
  PosProductSnapshot,
  PosSalePayload,
  PosShiftRow,
} from "../types";

interface CartLine {
  product: PosProductSnapshot;
  quantity: number;
}

export function PosTerminal({
  initialProducts,
  customers,
  activeShift,
  canSell,
}: {
  initialProducts: PosProductSnapshot[];
  customers: { id: string; fullName: string }[];
  activeShift: PosShiftRow | null;
  canSell: boolean;
}) {
  const router = useRouter();
  const [products, setProducts] = useState<PosProductSnapshot[]>(initialProducts);
  const [online, setOnline] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [discount, setDiscount] = useState("0");
  const [legs, setLegs] = useState<PosPaymentLeg[]>([
    { paymentMethod: "upi", amount: "" },
  ]);
  const [busy, setBusy] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [queued, setQueued] = useState<OfflineQueuedSale[]>([]);
  const [receipt, setReceipt] = useState<{
    orderNumber: string;
    invoiceNumber: string | null;
    total: string;
    offline?: boolean;
  } | null>(null);

  const adapter = useMemo(() => createIndexedDBQueueAdapter(), []);

  useEffect(() => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    if (initialProducts.length > 0) {
      void cachePosProducts(initialProducts).catch(() => undefined);
    } else {
      void loadCachedPosProducts()
        .then((cached) => {
          if (cached.length > 0) setProducts(cached);
        })
        .catch(() => undefined);
    }

    const refreshQueue = () =>
      void adapter.getAll().then(setQueued).catch(() => undefined);
    refreshQueue();

    const onOnline = () => {
      setOnline(true);
      void handleSyncNow();
    };
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.categoryName))).sort(),
    [products]
  );

  const filteredProducts = products.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    const matchC = category === "all" || p.categoryName === category;
    return matchQ && matchC;
  });

  const subtotal = useMemo(() => {
    return cart.reduce(
      (acc, l) => addMoney(acc, mulMoney(l.product.sellingPrice, l.quantity)).toFixed(2),
      "0.00"
    );
  }, [cart]);

  const billTotal = useMemo(() => {
    const diff = subMoney(subtotal, discount || "0");
    return diff.isNegative() ? "0.00" : diff.toFixed(2);
  }, [subtotal, discount]);

  const legsSum = useMemo(() => {
    return legs.reduce(
      (acc, leg) => addMoney(acc, leg.amount || "0").toFixed(2),
      "0.00"
    );
  }, [legs]);

  const addToCart = (product: PosProductSnapshot) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product.id === product.id);
      if (idx >= 0) {
        return prev.map((c, i) =>
          i === idx ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const sendSaleToServer = async (payload: PosSalePayload) => {
    const res = await fetch("/api/v1/pos/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      data?: { orderNumber: string; invoiceNumber?: string | null };
      error?: { message?: string };
    };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error?.message ?? `HTTP ${res.status}` };
    }
    return {
      ok: true,
      orderNumber: json.data?.orderNumber ?? "",
      invoiceNumber: json.data?.invoiceNumber ?? null,
    };
  };

  const handleSyncNow = async () => {
    setSyncing(true);
    try {
      const res = await flushOfflineQueue(adapter, async (p) => {
        const r = await sendSaleToServer(p);
        return { ok: r.ok, error: r.error };
      });
      const updated = await adapter.getAll();
      setQueued(updated);
      if (res.synced > 0) {
        toast.success(`Synced ${res.synced} offline sale(s).`);
        router.refresh();
      }
      if (res.failed > 0) {
        toast.warning(`${res.failed} offline sale(s) remain queued for retry.`);
      }
    } finally {
      setSyncing(false);
    }
  };

  const handleCompleteSale = async () => {
    if (!canSell) return;
    if (cart.length === 0) return toast.error("Add items to cart first.");

    const normalizedLegs: PosPaymentLeg[] =
      legs.length === 1 && !legs[0]!.amount
        ? [{ paymentMethod: legs[0]!.paymentMethod, amount: billTotal }]
        : legs.filter((l) => Number(l.amount || 0) > 0);

    const paidTotal = normalizedLegs.reduce(
      (acc, l) => addMoney(acc, l.amount).toFixed(2),
      "0.00"
    );
    if (paidTotal !== billTotal) {
      toast.error(`Payments (${formatINR(paidTotal)}) must equal bill (${formatINR(billTotal)}).`);
      return;
    }

    const payload: PosSalePayload = {
      idempotencyKey: crypto.randomUUID(),
      customerId: customerId || null,
      posShiftId: activeShift?.id ?? null,
      discountAmount: discount || "0",
      items: cart.map((c) => ({
        productId: c.product.id,
        quantity: c.quantity,
      })),
      payments: normalizedLegs,
      createdAtISO: new Date().toISOString(),
    };

    setBusy(true);
    try {
      if (!online) {
        await enqueueOfflineSale(adapter, payload);
        setQueued(await adapter.getAll());
        setReceipt({
          orderNumber: "QUEUED-OFFLINE",
          invoiceNumber: null,
          total: billTotal,
          offline: true,
        });
        setCart([]);
        setDiscount("0");
        setLegs([{ paymentMethod: "upi", amount: "" }]);
        toast.warning("Saved offline with unique idempotency key. Will sync when online.");
        return;
      }

      const res = await sendSaleToServer(payload);
      if (!res.ok) {
        // Never silently lose a sale on network hiccup
        await enqueueOfflineSale(adapter, payload);
        setQueued(await adapter.getAll());
        toast.error(`Saved offline queue for retry: ${res.error}`);
        return;
      }

      setReceipt({
        orderNumber: res.orderNumber ?? "",
        invoiceNumber: res.invoiceNumber ?? null,
        total: billTotal,
      });
      setCart([]);
      setDiscount("0");
      setLegs([{ paymentMethod: "upi", amount: "" }]);
      toast.success(`Sale ${res.orderNumber} completed.`);
      router.refresh();
    } catch {
      await enqueueOfflineSale(adapter, payload);
      setQueued(await adapter.getAll());
      toast.warning("Connection dropped — sale safely queued offline.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={online ? "success" : "warning"}>
            {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {online ? "Online" : "Offline Queue Mode"}
          </Badge>
          {activeShift ? (
            <Badge variant="caramel">
              Shift {activeShift.shiftNumber} · Expected Cash {formatINR(activeShift.expectedCash)}
            </Badge>
          ) : (
            <Badge variant="outline">No open cash shift</Badge>
          )}
        </div>

        {queued.length > 0 ? (
          <Button
            type="button"
            size="sm"
            variant="caramel"
            disabled={syncing || !online}
            onClick={() => void handleSyncNow()}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            Sync {queued.length} Queued Sale(s)
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
              <Input
                className="pl-9"
                placeholder="Quick search product or SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              <Button type="button" size="sm" variant={category === "all" ? "default" : "outline"} onClick={() => setCategory("all")}>
                All
              </Button>
              {categories.map((cat) => (
                <Button key={cat} type="button" size="sm" variant={category === cat ? "default" : "outline"} onClick={() => setCategory(cat)}>
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">No available products found.</CardContent></Card>
          ) : (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addToCart(p)}
                  className="rounded-xl border border-border bg-card p-3.5 text-left transition-all hover:border-caramel hover:bg-cream/50 active:scale-[0.98] cursor-pointer"
                >
                  <p className="text-xs text-cocoa-muted truncate">{p.categoryName}</p>
                  <p className="font-semibold text-sm text-chocolate mt-0.5 line-clamp-2">{p.name}</p>
                  <p className="mt-2 font-bold text-base tabular-nums text-foreground">
                    {formatINR(p.sellingPrice)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex justify-between items-center">
              <span>Current Bill ({cart.length})</span>
              {cart.length > 0 ? (
                <button type="button" className="text-xs text-destructive hover:underline cursor-pointer" onClick={() => setCart([])}>
                  Clear
                </button>
              ) : null}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label className="text-xs">Customer</Label>
              <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="flex h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs">
                <option value="">Walk-in Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.fullName}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">Tap products to add to cart.</p>
              ) : (
                cart.map((line) => (
                  <div key={line.product.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{line.product.name}</p>
                      <p className="text-muted-foreground tabular-nums">{formatINR(line.product.sellingPrice)} each</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button type="button" size="icon" variant="outline" className="h-7 w-7" onClick={() => updateQty(line.product.id, -1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center font-mono tabular-nums">{line.quantity}</span>
                      <Button type="button" size="icon" variant="outline" className="h-7 w-7" onClick={() => updateQty(line.product.id, 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs">Discount (₹)</Label>
                <Input className="w-24 h-8 text-right" value={discount} onChange={(e) => setDiscount(e.target.value)} />
              </div>
              <div className="flex justify-between text-base font-bold text-chocolate tabular-nums">
                <span>Total</span>
                <span>{formatINR(billTotal)}</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Payment Split</Label>
                <button
                  type="button"
                  onClick={() => setLegs((prev) => [...prev, { paymentMethod: "cash", amount: "" }])}
                  className="text-xs text-caramel-dark hover:underline cursor-pointer"
                >
                  + Add Split
                </button>
              </div>
              {legs.map((leg, i) => (
                <div key={i} className="flex gap-1.5 items-center">
                  <select
                    value={leg.paymentMethod}
                    onChange={(e) =>
                      setLegs((prev) =>
                        prev.map((x, idx) =>
                          idx === i ? { ...x, paymentMethod: e.target.value as PaymentMethod } : x
                        )
                      )
                    }
                    className="h-8 rounded-md border border-input bg-card px-2 text-xs flex-1"
                  >
                    <option value="upi">UPI</option>
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="other">Other</option>
                  </select>
                  <Input
                    className="h-8 w-24 text-right text-xs"
                    placeholder={billTotal}
                    value={leg.amount}
                    onChange={(e) =>
                      setLegs((prev) =>
                        prev.map((x, idx) => (idx === i ? { ...x, amount: e.target.value } : x))
                      )
                    }
                  />
                  {legs.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setLegs((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  ) : null}
                </div>
              ))}
              {legs.length > 1 ? (
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  Split sum: {formatINR(legsSum)} / {formatINR(billTotal)}
                </p>
              ) : null}
            </div>

            <Button
              type="button"
              className="w-full h-11 text-base"
              disabled={busy || !canSell || cart.length === 0}
              onClick={() => void handleCompleteSale()}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Complete Sale
            </Button>
          </CardContent>
        </Card>
      </div>

      <Dialog open={receipt !== null} onOpenChange={(v) => !v && setReceipt(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{receipt?.offline ? "Saved to Offline Queue" : "Sale Completed"}</DialogTitle>
            <DialogDescription>
              {receipt?.offline
                ? "This bill will automatically sync when connectivity returns."
                : "Receipt generated and payments recorded."}
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border bg-cream-soft/50 p-4 text-sm space-y-1.5 font-mono">
            <p>Order: <strong>{receipt?.orderNumber}</strong></p>
            {receipt?.invoiceNumber ? <p>Receipt: <strong>{receipt.invoiceNumber}</strong></p> : null}
            <p>Total: <strong>{receipt ? formatINR(receipt.total) : ""}</strong></p>
          </div>
          <div className="flex justify-end gap-2">
            {!receipt?.offline ? (
              <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" /> Print
              </Button>
            ) : null}
            <Button type="button" size="sm" onClick={() => setReceipt(null)}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
