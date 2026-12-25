"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { saveDashboardPreferencesAction } from "../actions";
import {
  DASHBOARD_WIDGETS,
  type DashboardDateRange,
  type DashboardRangePreset,
} from "../types";

const PRESETS: { key: DashboardRangePreset; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "this_week", label: "This Week" },
  { key: "this_month", label: "This Month" },
  { key: "prev_month", label: "Prev Month" },
  { key: "fy", label: "FY" },
];

export function DashboardToolbar({
  range,
  initialHiddenWidgets,
}: {
  range: DashboardDateRange;
  initialHiddenWidgets: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [customFrom, setCustomFrom] = useState(range.from);
  const [customTo, setCustomTo] = useState(range.to);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [hidden, setHidden] = useState<string[]>(initialHiddenWidgets);

  function goPreset(preset: DashboardRangePreset) {
    router.push(`/dashboard?range=${preset}`);
  }

  function applyCustom(e: React.FormEvent) {
    e.preventDefault();
    router.push(
      `/dashboard?range=custom&from=${encodeURIComponent(customFrom)}&to=${encodeURIComponent(customTo)}`
    );
  }

  function toggleWidget(id: string) {
    setHidden((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function savePrefs() {
    startTransition(async () => {
      const res = await saveDashboardPreferencesAction({
        hiddenWidgets: hidden,
        defaultRange: range.preset,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("Dashboard preferences saved.");
      setPrefsOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#4A281C]/15 bg-white p-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((p) => (
          <Button
            key={p.key}
            size="sm"
            variant={range.preset === p.key ? "default" : "outline"}
            onClick={() => goPreset(p.key)}
            className={range.preset === p.key ? "bg-[#4A281C] text-[#FFF4E3]" : "text-xs"}
          >
            {p.label}
          </Button>
        ))}
        <form onSubmit={applyCustom} className="flex items-center gap-1.5 ml-1">
          <Input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} className="h-8 w-32 text-xs" />
          <span className="text-xs text-[#4A281C]/55">–</span>
          <Input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} className="h-8 w-32 text-xs" />
          <Button type="submit" size="sm" variant={range.preset === "custom" ? "default" : "outline"}>
            Go
          </Button>
        </form>
      </div>
      <Button size="sm" variant="outline" onClick={() => setPrefsOpen(true)}>
        <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
        Customize
      </Button>

      <Dialog open={prefsOpen} onOpenChange={setPrefsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customize Dashboard Widgets</DialogTitle>
          </DialogHeader>
          <div className="space-y-2.5 py-2">
            {DASHBOARD_WIDGETS.map((w) => (
              <label key={w.id} className="flex items-center justify-between text-sm cursor-pointer">
                <span className="text-[#4A281C]">{w.label}</span>
                <input
                  type="checkbox"
                  checked={!hidden.includes(w.id)}
                  onChange={() => toggleWidget(w.id)}
                  className="h-4 w-4 accent-[#4A281C]"
                />
              </label>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPrefsOpen(false)}>Cancel</Button>
            <Button onClick={savePrefs} disabled={isPending} className="bg-[#4A281C] text-[#FFF4E3]">
              {isPending ? "Saving..." : "Save Layout"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
