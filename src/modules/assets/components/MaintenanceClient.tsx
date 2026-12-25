"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR } from "@/lib/decimal";
import { createMaintenanceAction, updateMaintenanceStatusAction } from "../actions";
import type {
  AssetMaintenanceRow,
  AssetRow,
  MaintenanceStatus,
  MaintenanceType,
} from "../types";

interface Props {
  assets: AssetRow[];
  records: AssetMaintenanceRow[];
  defaultDate: string;
  canManage: boolean;
}

export function MaintenanceClient({ assets, records, defaultDate, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [assetId, setAssetId] = useState(assets[0]?.id ?? "");
  const [type, setType] = useState<MaintenanceType>("preventive");
  const [scheduledDate, setScheduledDate] = useState(defaultDate);
  const [vendorName, setVendorName] = useState("");
  const [cost, setCost] = useState("0");
  const [nextDue, setNextDue] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createMaintenanceAction({
        assetId,
        maintenanceType: type,
        scheduledDate,
        vendorName,
        cost: cost || "0",
        status: "scheduled",
        nextDueDate: nextDue || null,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Maintenance scheduled.");
      setVendorName("");
      setCost("0");
      setNextDue("");
      router.refresh();
    });
  }

  function changeStatus(id: string, status: MaintenanceStatus) {
    startTransition(async () => {
      const res = await updateMaintenanceStatusAction({
        id,
        status,
        completedDate: status === "completed" ? defaultDate : null,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Maintenance status updated.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {canManage && assets.length > 0 && (
        <Card className="border-[#4A281C]/15">
          <CardHeader>
            <CardTitle className="text-base text-[#4A281C]">Log / Schedule Service</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-6 sm:items-end">
              <div className="space-y-1">
                <Label>Asset</Label>
                <select
                  value={assetId}
                  onChange={(e) => setAssetId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.assetCode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Type</Label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as MaintenanceType)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="preventive">Preventive</option>
                  <option value="repair">Repair</option>
                  <option value="calibration">Calibration</option>
                  <option value="cleaning">Deep Cleaning</option>
                  <option value="warranty_service">Warranty Service</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Scheduled Date</Label>
                <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label>Vendor</Label>
                <Input value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="Service engineer" />
              </div>
              <div className="space-y-1">
                <Label>Est. Cost (₹)</Label>
                <Input type="number" step="0.01" min="0" value={cost} onChange={(e) => setCost(e.target.value)} />
              </div>
              <Button type="submit" disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
                {isPending ? "Saving..." : "Schedule"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Scheduled</th>
              <th className="px-4 py-3">Vendor</th>
              <th className="px-4 py-3 text-right">Cost</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {records.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No maintenance records logged yet.
                </td>
              </tr>
            ) : (
              records.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">
                    {m.assetName} <span className="font-mono text-xs text-[#4A281C]/55">({m.assetCode})</span>
                  </td>
                  <td className="px-4 py-3 capitalize text-xs">{m.maintenanceType.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 font-mono text-xs">{m.scheduledDate}</td>
                  <td className="px-4 py-3 text-xs">{m.vendorName || "—"}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(m.cost)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        m.status === "completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }
                    >
                      {m.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canManage && m.status !== "completed" && m.status !== "cancelled" && (
                      <Button size="sm" variant="ghost" onClick={() => changeStatus(m.id, "completed")}>
                        Mark Completed
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
