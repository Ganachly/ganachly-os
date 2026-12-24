"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Download, Loader2, Plus, Search } from "lucide-react";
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
import { createCustomerAction } from "../actions";
import type { CustomerRow } from "../types";

export function CustomersDirectory({
  customers,
  canManage,
  canExport,
}: {
  customers: CustomerRow[];
  canManage: boolean;
  canExport: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    source: "whatsapp" as const,
    dietaryNotes: "",
    marketingConsent: false,
    stateCode: "06",
  });

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      (c.phone ?? "").toLowerCase().includes(q) ||
      c.customerCode.toLowerCase().includes(q)
    );
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await createCustomerAction(form);
      if (!res.ok) return toast.error(res.error.message);
      toast.success("Customer added.");
      setOpen(false);
      setForm((s) => ({ ...s, fullName: "", phone: "", email: "", dietaryNotes: "" }));
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
            <Input
              className="pl-9"
              placeholder="Search name, phone, or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            {canExport ? (
              <Button asChild size="sm" variant="outline">
                <a href="/api/v1/exports/customers" download>
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </a>
              </Button>
            ) : null}
            {canManage ? (
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4" />
                    Add Customer
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>New Customer</DialogTitle>
                    <DialogDescription>
                      Record marketing consent explicitly before any promotional outreach.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreate} className="space-y-3">
                    <div className="space-y-1">
                      <Label>Full Name</Label>
                      <Input required value={form.fullName} onChange={(e) => setForm((s) => ({ ...s, fullName: e.target.value }))} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <Label>Phone</Label>
                        <Input placeholder="98XXXXXXXX" value={form.phone} onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))} />
                      </div>
                      <div className="space-y-1">
                        <Label>Source</Label>
                        <select
                          value={form.source}
                          onChange={(e) => setForm((s) => ({ ...s, source: e.target.value as typeof form.source }))}
                          className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                        >
                          <option value="walk_in">Walk-in</option>
                          <option value="whatsapp">WhatsApp</option>
                          <option value="instagram">Instagram</option>
                          <option value="website">Website</option>
                          <option value="phone">Phone</option>
                          <option value="event">Event / Stall</option>
                          <option value="referral">Referral</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label>Email (optional)</Label>
                      <Input type="email" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} />
                    </div>
                    <div className="space-y-1">
                      <Label>Voluntary Dietary / Allergy Notes</Label>
                      <Input placeholder="Only when supplied by customer" value={form.dietaryNotes} onChange={(e) => setForm((s) => ({ ...s, dietaryNotes: e.target.value }))} />
                    </div>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.marketingConsent}
                        onChange={(e) => setForm((s) => ({ ...s, marketingConsent: e.target.checked }))}
                        className="accent-[#4A281C]"
                      />
                      Customer consented to promotional updates
                    </label>
                    <div className="flex justify-end gap-2 pt-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
                      <Button type="submit" size="sm" disabled={saving}>
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Customer
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No customers recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-cream-soft/40 text-left text-xs uppercase text-cocoa-muted">
                    <th className="py-2.5 pl-4 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Source</th>
                    <th className="py-2.5 pr-4 text-right">Orders</th>
                    <th className="py-2.5 pr-4 text-right">LTV</th>
                    <th className="py-2.5 pr-4 text-right">Points</th>
                    <th className="py-2.5 pr-4">Consent</th>
                    <th className="py-2.5 pr-4 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-sand-soft/25">
                      <td className="py-3 pl-4 pr-4">
                        <p className="font-medium text-foreground">
                          {c.fullName}{" "}
                          {c.orderCount >= 2 ? (
                            <Badge variant="caramel" className="text-[10px] ml-1">Repeat</Badge>
                          ) : null}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {c.customerCode} {c.phone ? `· ${c.phone}` : ""}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs capitalize">{c.source.replace("_", " ")}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{c.orderCount}</td>
                      <td className="py-3 pr-4 text-right tabular-nums font-medium">{formatINR(c.totalSpent)}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{c.loyaltyPoints}</td>
                      <td className="py-3 pr-4">
                        <Badge variant={c.marketingConsent ? "success" : "secondary"}>
                          {c.marketingConsent ? "Yes" : "No"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/customers/${c.id}`}>
                            Open <ArrowRight className="h-3.5 w-3.5" />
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
