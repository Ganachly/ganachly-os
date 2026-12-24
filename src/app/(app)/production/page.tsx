import Link from "next/link";
import { CalendarDays, CheckSquare, ChefHat, ClipboardCheck, Flame } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProductionSummaryStats, listProductionBatches } from "@/modules/production";

export const dynamic = "force-dynamic";

export default async function ProductionPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "production.view")) {
    return <AccessDeniedCard permission="production.view" />;
  }
  const [stats, batches] = await Promise.all([
    getProductionSummaryStats(ctx.businessId),
    listProductionBatches(ctx.businessId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Production & Kitchen Overview</h1>
          <p className="text-sm text-[#4A281C]/70">
            Schedule scaled batches, track kitchen tasks, inspect QC, and log wastage via FEFO.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/production/planning">
              <CalendarDays className="mr-1.5 h-4 w-4" />
              Plans
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/production/tasks">
              <CheckSquare className="mr-1.5 h-4 w-4" />
              Tasks
            </Link>
          </Button>
          <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Link href="/production/batches">
              <ChefHat className="mr-1.5 h-4 w-4" />
              Batches
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase text-[#4A281C]/60">Active Batches</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{stats.activeBatches}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">{stats.completedBatches} completed</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase text-[#4A281C]/60">Pending Tasks</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{stats.pendingTasks}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">Kitchen queue</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase text-emerald-800">
            <ClipboardCheck className="h-3.5 w-3.5" />
            QC Pass / Fail
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-900">
            {stats.qcPassedCount} / {stats.qcFailedCount}
          </div>
          <div className="mt-1 text-xs text-emerald-800/75">Recorded inspections</div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase text-rose-800">
            <Flame className="h-3.5 w-3.5" />
            Wastage Loss
          </div>
          <div className="mt-1 text-2xl font-bold text-rose-900">{formatINR(stats.totalWastageLoss)}</div>
          <div className="mt-1 text-xs text-rose-800/75">Cumulative recorded loss</div>
        </div>
      </div>

      <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#4A281C]">Recent Production Batches</h2>
          <Link href="/production/batches" className="text-xs font-medium text-[#C58B55] hover:underline">
            Manage all →
          </Link>
        </div>
        {batches.length === 0 ? (
          <p className="py-6 text-sm text-[#4A281C]/60">
            No production batches scheduled yet. Create a recipe first, then schedule batches here.
          </p>
        ) : (
          <div className="divide-y divide-[#4A281C]/10 text-sm">
            {batches.slice(0, 8).map((b) => (
              <div key={b.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-medium text-[#4A281C]">
                    {b.batchNumber} · {b.recipeName}
                  </div>
                  <div className="text-xs text-[#4A281C]/60">
                    {b.scheduledDate} · Planned {Number(b.plannedOutputQty)} · Scale {b.scaleFactor}×
                  </div>
                </div>
                <Badge variant="outline" className="capitalize">
                  {b.status.replace(/_/g, " ")}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
