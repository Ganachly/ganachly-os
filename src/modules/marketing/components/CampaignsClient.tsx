"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Info } from "lucide-react";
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
import { saveCampaignAction } from "../actions";
import type {
  CampaignChannel,
  CampaignRow,
  CampaignStatus,
  CampaignType,
} from "../types";

interface Props {
  campaigns: CampaignRow[];
  defaultDate: string;
  canManage: boolean;
}

export function CampaignsClient({ campaigns, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CampaignRow | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState<CampaignType>("seasonal");
  const [channel, setChannel] = useState<CampaignChannel>("internal");
  const [status, setStatus] = useState<CampaignStatus>("draft");
  const [startDate, setStartDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState(defaultDate);
  const [budget, setBudget] = useState("0");
  const [spend, setSpend] = useState("0");
  const [segment, setSegment] = useState("");
  const [notes, setNotes] = useState("");

  function openNew() {
    setEditing(null);
    setCode("");
    setName("");
    setType("seasonal");
    setChannel("internal");
    setStatus("draft");
    setStartDate(defaultDate);
    setEndDate(defaultDate);
    setBudget("0");
    setSpend("0");
    setSegment("");
    setNotes("");
    setOpen(true);
  }

  function openEdit(c: CampaignRow) {
    setEditing(c);
    setCode(c.campaignCode);
    setName(c.name);
    setType(c.campaignType);
    setChannel(c.channel);
    setStatus(c.status);
    setStartDate(c.startDate);
    setEndDate(c.endDate);
    setBudget(c.budgetAmount);
    setSpend(c.actualSpend);
    setSegment(c.targetSegment);
    setNotes(c.notes);
    setOpen(true);
  }

  function handleSave() {
    startTransition(async () => {
      const res = await saveCampaignAction({
        id: editing?.id,
        campaignCode: code,
        name,
        campaignType: type,
        channel,
        status,
        startDate,
        endDate,
        budgetAmount: budget || "0",
        actualSpend: spend || "0",
        targetSegment: segment,
        notes,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success(editing ? "Campaign updated." : "Campaign created.");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
        <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <span>
          No external WhatsApp, SMS, or email broadcast gateway is connected yet. Campaigns track planning, budgets, spend, and coupon-attributed revenue only — delivery confirmation stays <code>false</code> until a real provider confirms delivery.
        </span>
      </div>

      {canManage && (
        <div className="flex justify-end">
          <Button onClick={openNew} className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Plus className="mr-1.5 h-4 w-4" />
            New Campaign
          </Button>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Campaign / Code</th>
              <th className="px-4 py-3">Channel / Type</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3 text-right">Spend</th>
              <th className="px-4 py-3 text-right">Attributed Rev.</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {campaigns.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No campaigns created yet. Create a seasonal Diwali, Christmas, or exhibition promotion.
                </td>
              </tr>
            ) : (
              campaigns.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#4A281C]">{c.name}</div>
                    <div className="font-mono text-xs text-[#4A281C]/55">{c.campaignCode}</div>
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-[#4A281C]/75">
                    <div>{c.channel}</div>
                    <div className="text-[#4A281C]/55">{c.campaignType}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#4A281C]/75 whitespace-nowrap">
                    {c.startDate} → {c.endDate}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(c.actualSpend)}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {formatINR(c.attributedRevenue)}
                    <div className="text-[11px] text-[#4A281C]/55">{c.redemptionCount} uses</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={c.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}>
                      {c.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canManage && (
                      <Button size="sm" variant="ghost" onClick={() => openEdit(c)}>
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
            <DialogTitle>{editing ? "Edit Campaign" : "New Campaign"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-2">
            <div className="space-y-1">
              <Label>Code *</Label>
              <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CAMP-XMAS26" />
            </div>
            <div className="space-y-1">
              <Label>Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Christmas Gingerbread Promo" />
            </div>
            <div className="space-y-1">
              <Label>Type</Label>
              <select value={type} onChange={(e) => setType(e.target.value as CampaignType)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="seasonal">Seasonal</option>
                <option value="discount">Discount</option>
                <option value="referral">Referral</option>
                <option value="loyalty">Loyalty</option>
                <option value="event">Event</option>
                <option value="social">Social</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Channel</Label>
              <select value={channel} onChange={(e) => setChannel(e.target.value as CampaignChannel)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="internal">Internal / Counter</option>
                <option value="instagram">Instagram</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="offline">Offline / Print</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Budget (₹)</Label>
              <Input type="number" step="0.01" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Actual Spend (₹)</Label>
              <Input type="number" step="0.01" min="0" value={spend} onChange={(e) => setSpend(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <select value={status} onChange={(e) => setStatus(e.target.value as CampaignStatus)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Target Segment</Label>
              <Input value={segment} onChange={(e) => setSegment(e.target.value)} placeholder="Repeat buyers" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label>Notes</Label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Campaign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
