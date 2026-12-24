"use client";

import { useState, useTransition } from "react";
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
import { saveSupplierAction } from "../actions";
import type { SupplierRow } from "../types";

interface Props {
  suppliers: SupplierRow[];
  canManage: boolean;
}

export function SuppliersClient({ suppliers, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierRow | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Faridabad");
  const [stateCode, setStateCode] = useState("06");
  const [gstin, setGstin] = useState("");
  const [terms, setTerms] = useState("0");

  function openNew() {
    setEditing(null);
    setCode("");
    setName("");
    setContactPerson("");
    setPhone("");
    setEmail("");
    setCity("Faridabad");
    setStateCode("06");
    setGstin("");
    setTerms("0");
    setOpen(true);
  }

  function openEdit(s: SupplierRow) {
    setEditing(s);
    setCode(s.supplierCode);
    setName(s.name);
    setContactPerson(s.contactPerson);
    setPhone(s.phone);
    setEmail(s.email);
    setCity(s.city);
    setStateCode(s.stateCode);
    setGstin(s.gstin);
    setTerms(String(s.paymentTermsDays));
    setOpen(true);
  }

  function handleSave() {
    startTransition(async () => {
      const res = await saveSupplierAction({
        id: editing?.id,
        supplierCode: code,
        name,
        contactPerson,
        phone,
        email,
        city,
        stateCode,
        gstin,
        paymentTermsDays: Number(terms || 0),
        isActive: true,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(editing ? "Supplier updated." : "Supplier added.");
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
            Add Supplier
          </Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase tracking-wide text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Supplier / Code</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">GSTIN / State</th>
              <th className="px-4 py-3 text-right">Terms</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {suppliers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No suppliers added yet. Add your dairy, chocolate, flour, or packaging vendors.
                </td>
              </tr>
            ) : (
              suppliers.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{s.name}</div>
                    <div className="font-mono text-xs text-[#4A281C]/60">{s.supplierCode}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75">
                    <div>{s.contactPerson || "—"}</div>
                    <div>{s.phone || s.email || "—"}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-mono">{s.gstin || "Unregistered"}</div>
                    <div className="text-[#4A281C]/60">State {s.stateCode}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs">
                    {s.paymentTermsDays}d
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={s.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}>
                      {s.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canManage && (
                      <Button size="sm" variant="ghost" onClick={() => openEdit(s)}>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Supplier" : "New Supplier"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Code *</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="SUP-001" />
            </div>
            <div className="space-y-1">
              <Label>Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Vendor Legal Name" />
            </div>
            <div className="space-y-1">
              <Label>Contact Person</Label>
              <Input value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>City</Label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>GSTIN (15 chars)</Label>
              <Input value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} maxLength={15} placeholder="06AAAAA0000A1Z5" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label>State Code</Label>
                <Input value={stateCode} onChange={(e) => setStateCode(e.target.value)} maxLength={2} placeholder="06" />
              </div>
              <div className="space-y-1">
                <Label>Terms (d)</Label>
                <Input type="number" min="0" value={terms} onChange={(e) => setTerms(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Supplier"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
