import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getGstOverviewData } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function GstReconciliationPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const { purchases, summary } = await getGstOverviewData(ctx.businessId);
  const pendingCount = purchases.filter((p) => p.itcEligibility === "pending_review").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">GST Reconciliation Workbench</h1>
        <p className="text-sm text-[#4A281C]/70">
          Compare inward bills against GSTR-2B before moving pending ITC to eligible.
        </p>
      </div>
      <div className="grid max-w-3xl gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <div className="text-xs uppercase text-emerald-800">Eligible ITC</div>
          <div className="mt-1 font-mono text-xl font-bold text-emerald-900">{formatINR(summary.totalEligibleItc)}</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
          <div className="text-xs uppercase text-amber-800">Pending Review ({pendingCount})</div>
          <div className="mt-1 font-mono text-xl font-bold text-amber-900">{formatINR(summary.pendingReviewItcTotal)}</div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
          <div className="text-xs uppercase text-rose-800">Ineligible ITC</div>
          <div className="mt-1 font-mono text-xl font-bold text-rose-900">{formatINR(summary.ineligibleItcTotal)}</div>
        </div>
      </div>
    </div>
  );
}
