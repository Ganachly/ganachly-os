"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { INDIAN_STATE_CODES, type IndianStateCode } from "@/lib/gst";
import { computeOrderTotals } from "../calculations";
import { createOrderAction } from "../actions";
import { ORDER_CHANNELS } from "../types";

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  sellingPrice: string;
  gstRatePercent: string;
  taxInclusive: boolean;
}

interface CustomerOption {
  id: string;
  fullName: string;
  phone: string | null;
  stateCode: string;
}

interface LineDraft {
  key: string;
  productId: string;
  quantity: string;
  customizationNotes: string;
}

export function NewOrderForm({
  products,
  customers,
  supplierStateCode,
}: {
  products: ProductOption[];
  customers: CustomerOption[];
  supplierStateCode: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [channel, setChannel] = useState<(typeof ORDER_CHANNELS)[number]>("whatsapp");
  const [fulfillmentType, setFulfillmentType] = useState<"counter" | "pickup" | "delivery" | "event">("pickup");
  const [posState, setPosState] = useState<string>(supplierStateCode || "06");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [packagingCharges, setPackagingCharges] = useState("0");
  const [deliveryCharges, setDeliveryCharges] = useState("0");
  const [advanceAmount, setAdvanceAmount] = useState("0");
  const [advanceMethod, setAdvanceMethod] = useState<"cash" | "upi" | "card" | "bank_transfer">("upi");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [lines, setLines] = useState<LineDraft[]>(
    products[0]
      ? [{ key: "line-1", productId: products[0].id, quantity: "1", customizationNotes: "" }]
      : []
  );

  const totals = useMemo(() => {
    const valid = lines
      .map((l) => {
        const prod = products.find((p) => p.id === l.productId);
        if (!prod || Number(l.quantity) <= 0) return null;
        return {
          quantity: l.quantity,
          unitPrice: prod.sellingPrice,
          gstRatePercent: prod.gstRatePercent,
          taxInclusive: prod.taxInclusive,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (valid.length === 0) return null;
    try {
      return computeOrderTotals({
        items: valid,
        supplierStateCode: (supplierStateCode || "06") as IndianStateCode,
        placeOfSupplyStateCode: (posState || "06") as IndianStateCode,
        orderDiscount: discountAmount || "0",
        packagingCharges: packagingCharges || "0",
        deliveryCharges: deliveryCharges || "0",
        advanceAmount: advanceAmount || "0",
      });
    } catch {
      return null;
    }
  }, [lines, products, supplierStateCode, posState, discountAmount, packagingCharges, deliveryCharges, advanceAmount]);

  const addLine = () => {
    const first = products[0];
    if (!first) return;
    setLines((prev) => [
      ...prev,
      { key: crypto.randomUUID(), productId: first.id, quantity: "1", customizationNotes: "" },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      toast.error("Add at least one product line.");
      return;
    }
    setSaving(true);
    try {
      const res = await createOrderAction({
        customerId,
        customerName,
        customerPhone,
        channel,
        orderStatus: Number(advanceAmount || 0) > 0 ? "confirmed" : "awaiting_advance",
        fulfillmentType,
        placeOfSupplyStateCode: posState,
        scheduledDate,
        scheduledTime,
        discountAmount,
        packagingCharges,
        deliveryCharges,
        advanceAmount,
        advanceMethod,
        specialInstructions,
        idempotencyKey: crypto.randomUUID(),
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: Number(l.quantity),
          customizationNotes: l.customizationNotes,
        })),
      });
      if (!res.ok) return toast.error(res.error.message);
      toast.success(`Order ${res.data.orderNumber} created.`);
      router.push(`/orders/${res.data.orderId}`);
    } finally {
      setSaving(false);
    }
  };

  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          Create at least one product in <strong>/products</strong> before creating orders.
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardHeader><CardTitle className="text-sm">Customer &amp; Channel</CardTitle></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2">
              <Label>Existing Customer (optional)</Label>
              <select
                value={customerId}
                onChange={(e) => {
                  const id = e.target.value;
                  setCustomerId(id);
                  const found = customers.find((c) => c.id === id);
                  if (found) {
                    setPosState(found.stateCode);
                  }
                }}
                className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
              >
                <option value="">Walk-in / New Customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} {c.phone ? `(${c.phone})` : ""}
                  </option>
                ))}
              </select>
            </div>
            {!customerId ? (
              <>
                <div className="space-y-1">
                  <Label>Walk-in / Contact Name</Label>
                  <Input placeholder="Walk-in Customer" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Phone</Label>
                  <Input placeholder="98XXXXXXXX" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                </div>
              </>
            ) : null}
            <div className="space-y-1">
              <Label>Channel</Label>
              <select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm">
                {ORDER_CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>{ch.replace("_", " ")}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Fulfillment</Label>
              <select value={fulfillmentType} onChange={(e) => setFulfillmentType(e.target.value as typeof fulfillmentType)} className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="pickup">Pickup</option>
                <option value="delivery">Delivery</option>
                <option value="counter">Counter</option>
                <option value="event">Event Stall</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Pickup / Delivery Date</Label>
              <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Time Slot</Label>
              <Input placeholder="e.g. 5:00 PM" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <Label>Place of Supply (GST State)</Label>
              <select value={posState} onChange={(e) => setPosState(e.target.value)} className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm">
                {Object.entries(INDIAN_STATE_CODES).map(([code, name]) => (
                  <option key={code} value={code}>{code} — {name}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm">Order Line Items</CardTitle>
            <Button type="button" size="sm" variant="outline" onClick={addLine}>
              <Plus className="h-3.5 w-3.5" /> Add Item
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {lines.map((line) => (
              <div key={line.key} className="grid gap-2 sm:grid-cols-12 items-center rounded-lg border border-border p-3">
                <select
                  value={line.productId}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((x) => (x.key === line.key ? { ...x, productId: e.target.value } : x))
                    )
                  }
                  className="sm:col-span-5 flex h-9 rounded-lg border border-input bg-card px-2.5 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatINR(p.sellingPrice)})
                    </option>
                  ))}
                </select>
                <Input
                  type="number"
                  min={0.01}
                  step="any"
                  className="sm:col-span-2"
                  value={line.quantity}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((x) => (x.key === line.key ? { ...x, quantity: e.target.value } : x))
                    )
                  }
                />
                <Input
                  className="sm:col-span-4"
                  placeholder="Cake note / customization"
                  value={line.customizationNotes}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((x) => (x.key === line.key ? { ...x, customizationNotes: e.target.value } : x))
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={lines.length <= 1}
                  onClick={() => setLines((prev) => prev.filter((x) => x.key !== line.key))}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
            <div className="space-y-1 pt-2">
              <Label>Special Instructions</Label>
              <Input placeholder="Eggless message, ribbon colour, delivery landmark..." value={specialInstructions} onChange={(e) => setSpecialInstructions(e.target.value)} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit">
        <CardHeader><CardTitle className="text-sm">Totals &amp; Advance</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1"><Label className="text-xs">Discount ₹</Label><Input value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} /></div>
            <div className="space-y-1"><Label className="text-xs">Packaging ₹</Label><Input value={packagingCharges} onChange={(e) => setPackagingCharges(e.target.value)} /></div>
            <div className="space-y-1"><Label className="text-xs">Delivery ₹</Label><Input value={deliveryCharges} onChange={(e) => setDeliveryCharges(e.target.value)} /></div>
            <div className="space-y-1"><Label className="text-xs">Advance ₹</Label><Input value={advanceAmount} onChange={(e) => setAdvanceAmount(e.target.value)} /></div>
          </div>
          {Number(advanceAmount || 0) > 0 ? (
            <div className="space-y-1">
              <Label className="text-xs">Advance Method</Label>
              <select value={advanceMethod} onChange={(e) => setAdvanceMethod(e.target.value as typeof advanceMethod)} className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm">
                <option value="upi">UPI</option>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
          ) : null}

          {totals ? (
            <div className="space-y-1.5 border-t border-border pt-3 text-xs tabular-nums">
              <div className="flex justify-between"><span className="text-muted-foreground">Taxable Value</span><span>{formatINR(totals.taxableAmount)}</span></div>
              {Number(totals.igstAmount) > 0 ? (
                <div className="flex justify-between"><span className="text-muted-foreground">IGST</span><span>{formatINR(totals.igstAmount)}</span></div>
              ) : (
                <>
                  <div className="flex justify-between"><span className="text-muted-foreground">CGST</span><span>{formatINR(totals.cgstAmount)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">SGST</span><span>{formatINR(totals.sgstAmount)}</span></div>
                </>
              )}
              <div className="flex justify-between text-base font-bold text-chocolate border-t border-border pt-2">
                <span>Total</span>
                <span>{formatINR(totals.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Balance Due</span>
                <span>{formatINR(totals.balanceDue)}</span>
              </div>
            </div>
          ) : null}

          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Create Order
          </Button>
          <p className="text-[11px] text-muted-foreground">
            Order creation records advance payments separately; unpaid amounts stay tracked as Balance Due.
          </p>
        </CardContent>
      </Card>
    </form>
  );
}
