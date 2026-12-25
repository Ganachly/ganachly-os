"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, TicketCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/decimal";
import { redeemCouponAction, saveCouponAction } from "../actions";
import type { CampaignRow, CouponRedemptionRow, CouponRow, DiscountType } from "../types";

interface Props {
  coupons: CouponRow[];
  campaigns: CampaignRow[];
  redemptions: CouponRedemptionRow[];
  canManage: boolean;
}

export function CouponsClient({ coupons, campaigns, redemptions, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const [code, setCode] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrder, setMinOrder] = useState("500");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [validUntil, setValidUntil] = useState("");

  const [redeemCode, setRedeemCode] = useState("");
  const [redeemAmount, setRedeemAmount] = useState("");

  function handleSave() {
    startTransition(async () => {
      const res = await saveCouponAction({
        campaignId: campaignId || null,
        code,
        description,
        discountType,
        discountValue,
        minOrderAmount: minOrder || "0",
        maxDiscountAmount: maxDiscount || null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
        perCustomerLimit: 1,
        validUntil: validUntil || null,
        isActive: true,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Coupon created.");
      setOpen(false);
      setCode("");
      setDescription("");
      router.refresh();
    });
  }

  function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await redeemCouponAction({
        code: redeemCode,
        orderAmount: redeemAmount,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(`Coupon redeemed! Discount applied: ${formatINR(res.data.discountApplied)}`);
      setRedeemCode("");
      setRedeemAmount("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#4A281C]/70">
          Redemptions execute atomically with row-level locking (`rpc_redeem_coupon`) to enforce usage limits.
        </p>
        {canManage && (
          <Button onClick={() => setOpen(true)} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Plus className="mr-1.5 h-4 w-4" />
            Create Coupon
          </Button>
        )}
      </div>

      {canManage && coupons.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-[#4A281C] flex items-center gap-2">
              <TicketCheck className="h-4 w-4 text-[#C58B55]" />
              Record Coupon Redemption
            </CardTitle>
            <CardDescription>Validate eligibility and apply discount atomically.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRedeem} className="grid gap-3 sm:grid-cols-4 sm:items-end">
              <div className="space-y-1">
                <Label>Coupon Code</Label>
                <Input value={redeemCode} onChange={(e) => setRedeemCode(e.target.value.toUpperCase())} placeholder="WELCOME10" required />
              </div>
              <div className="space-y-1">
                <Label>Order Amount (₹)</Label>
                <Input type="number" step="0.01" min="0" value={redeemAmount} onChange={(e) => setRedeemAmount(e.target.value)} required />
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Redeeming..." : "Redeem"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Campaign</th>
              <th className="px-4 py-3 text-right">Discount</th>
              <th className="px-4 py-3 text-right">Min Order</th>
              <th className="px-4 py-3 text-right">Usage</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No coupons created yet.
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="font-mono font-semibold text-[#4A281C]">{c.code}</div>
                    {c.description && <div className="text-xs text-[#4A281C]/55">{c.description}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs">{c.campaignName}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {c.discountType === "percentage" ? `${c.discountValue}%` : formatINR(c.discountValue)}
                    {c.maxDiscountAmount ? <div className="text-[11px] text-[#4A281C]/55">max {formatINR(c.maxDiscountAmount)}</div> : null}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(c.minOrderAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {c.timesUsed} / {c.usageLimit ?? "∞"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{c.validUntil || "No expiry"}</td>
                  <td className="px-4 py-3">
                    <Badge className={c.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}>
                      {c.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {redemptions.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-base font-semibold text-[#4A281C]">Recent Redemptions (Immutable)</h2>
          <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs uppercase text-[#4A281C]/75">
                <tr>
                  <th className="px-4 py-2">Code</th>
                  <th className="px-4 py-2">Campaign</th>
                  <th className="px-4 py-2 text-right">Order Amount</th>
                  <th className="px-4 py-2 text-right">Discount Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#4A281C]/10">
                {redemptions.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2 font-mono font-medium">{r.couponCode}</td>
                    <td className="px-4 py-2 text-xs">{r.campaignName}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatINR(r.orderAmount)}</td>
                    <td className="px-4 py-2 text-right font-mono">{formatINR(r.discountApplied)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Coupon</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Code *</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="GANACHLY10" />
            </div>
            <div className="space-y-1">
              <Label>Campaign (optional)</Label>
              <select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="">None</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Discount Type</Label>
              <select value={discountType} onChange={(e) => setDiscountType(e.target.value as DiscountType)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Discount Value *</Label>
              <Input type="number" step="0.01" min="0" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Min Order (₹)</Label>
              <Input type="number" step="0.01" min="0" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Max Discount (₹)</Label>
              <Input type="number" step="0.01" min="0" value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} placeholder="Optional cap" />
            </div>
            <div className="space-y-1">
              <Label>Total Usage Limit</Label>
              <Input type="number" min="1" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="Unlimited" />
            </div>
            <div className="space-y-1">
              <Label>Valid Until</Label>
              <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="10% off brownies over ₹500" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Create Coupon"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
