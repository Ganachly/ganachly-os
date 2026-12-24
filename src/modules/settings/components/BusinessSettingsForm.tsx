"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { INDIAN_STATE_CODES } from "@/lib/gst";
import { updateBusinessSettingsAction } from "../actions";
import type { BusinessSettingsData } from "../types";

export function BusinessSettingsForm({
  initial,
  canManage,
}: {
  initial: BusinessSettingsData;
  canManage: boolean;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: initial.name,
    legalName: initial.legalName,
    gstin: initial.gstin,
    fssaiNumber: initial.fssaiNumber,
    stateCode: initial.stateCode,
    allowNegativeStock: initial.allowNegativeStock,
    invoicePrefix: initial.invoicePrefix,
    orderPrefix: initial.orderPrefix,
    poPrefix: initial.poPrefix,
    grnPrefix: initial.grnPrefix,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateBusinessSettingsAction(form);
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Business settings saved and audited.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Business Identity &amp; Compliance</CardTitle>
          <CardDescription>
            {initial.businessStructure} · {initial.city}, {initial.state} ·{" "}
            {initial.currency} · {initial.timezone}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="biz-name">Display Name</Label>
            <Input
              id="biz-name"
              disabled={!canManage}
              value={form.name}
              onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-legal">Legal Name</Label>
            <Input
              id="biz-legal"
              disabled={!canManage}
              value={form.legalName}
              onChange={(e) =>
                setForm((s) => ({ ...s, legalName: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-gstin">GSTIN (Regular)</Label>
            <Input
              id="biz-gstin"
              disabled={!canManage}
              maxLength={15}
              placeholder="06XXXXX0000X1Z5"
              value={form.gstin}
              onChange={(e) =>
                setForm((s) => ({ ...s, gstin: e.target.value.toUpperCase() }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="biz-fssai">FSSAI License Number</Label>
            <Input
              id="biz-fssai"
              disabled={!canManage}
              placeholder="14-digit FSSAI number"
              value={form.fssaiNumber}
              onChange={(e) =>
                setForm((s) => ({ ...s, fssaiNumber: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="biz-state">Default GST Supplier State</Label>
            <select
              id="biz-state"
              disabled={!canManage}
              value={form.stateCode}
              onChange={(e) =>
                setForm((s) => ({ ...s, stateCode: e.target.value }))
              }
              className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
            >
              {Object.entries(INDIAN_STATE_CODES).map(([code, name]) => (
                <option key={code} value={code}>
                  {code} — {name}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Numbering Prefixes &amp; Stock Guard</CardTitle>
          <CardDescription>
            Document numbering prefixes and inventory safety defaults.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="pref-inv">Invoice Prefix</Label>
              <Input
                id="pref-inv"
                disabled={!canManage}
                value={form.invoicePrefix}
                onChange={(e) =>
                  setForm((s) => ({ ...s, invoicePrefix: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pref-ord">Order Prefix</Label>
              <Input
                id="pref-ord"
                disabled={!canManage}
                value={form.orderPrefix}
                onChange={(e) =>
                  setForm((s) => ({ ...s, orderPrefix: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pref-po">PO Prefix</Label>
              <Input
                id="pref-po"
                disabled={!canManage}
                value={form.poPrefix}
                onChange={(e) =>
                  setForm((s) => ({ ...s, poPrefix: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pref-grn">GRN Prefix</Label>
              <Input
                id="pref-grn"
                disabled={!canManage}
                value={form.grnPrefix}
                onChange={(e) =>
                  setForm((s) => ({ ...s, grnPrefix: e.target.value }))
                }
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-lg border border-border bg-cream-soft/40 p-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              disabled={!canManage}
              checked={form.allowNegativeStock}
              onChange={(e) =>
                setForm((s) => ({ ...s, allowNegativeStock: e.target.checked }))
              }
              className="mt-1 accent-[#4A281C]"
            />
            <span>
              <span className="font-medium text-foreground block">
                Allow negative stock (not recommended)
              </span>
              <span className="text-xs text-muted-foreground">
                Default is disallowed. Enabling flags negative movements and
                requires an audit reason on every override.
              </span>
            </span>
          </label>
        </CardContent>
        {canManage ? (
          <CardFooter className="justify-end">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Business Settings
            </Button>
          </CardFooter>
        ) : null}
      </Card>
    </form>
  );
}
