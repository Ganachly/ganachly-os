import Link from "next/link";
import { Download, FileSpreadsheet, Scale, Settings } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Button } from "@/components/ui/button";
import { getGstOverviewData } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function GstPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const { summary } = await getGstOverviewData(ctx.businessId);
  const canExport = userHasPermission(ctx, "gst.export");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Indian GST Overview</h1>
          <p className="text-sm text-[#4A281C]/70">
            Working reports for accountant review (Haryana 06 Regular GST). Does not file directly to GSTN.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/gst/gstr1"><FileSpreadsheet className="mr-1.5 h-4 w-4" /> GSTR-1</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/gst/gstr3b"><Scale className="mr-1.5 h-4 w-4" /> GSTR-3B</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/settings/tax"><Settings className="mr-1.5 h-4 w-4" /> Tax Rates</Link>
          </Button>
          {canExport && (
            <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
              <a href="/api/v1/exports/gst?type=sales">
                <Download className="mr-1.5 h-4 w-4" /> Export CSV
              </a>
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
        <strong>Accountant Review Notice:</strong> All GSTR-1 &amp; GSTR-3B figures are working summaries prepared from posted invoices and bills. Verify HSN/SAC classifications and ITC eligibility with your Chartered Accountant before filing.
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/60">Output Tax (Sales)</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(summary.totalOutputTax)}</div>
          <div className="mt-1 text-xs text-[#4A281C]/60">Taxable: {formatINR(summary.salesTaxable)}</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm">
          <div className="text-xs uppercase text-emerald-800">Eligible Input Tax Credit</div>
          <div className="mt-1 text-2xl font-bold text-emerald-900">{formatINR(summary.totalEligibleItc)}</div>
          <div className="mt-1 text-xs text-emerald-800/75">Verified eligible bills</div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm">
          <div className="text-xs uppercase text-amber-800">Pending / Ineligible ITC</div>
          <div className="mt-1 text-2xl font-bold text-amber-900">
            {formatINR(summary.pendingReviewItcTotal)}
          </div>
          <div className="mt-1 text-xs text-amber-800/75">Ineligible: {formatINR(summary.ineligibleItcTotal)}</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/20 bg-[#FFF4E3]/70 p-4 shadow-sm">
          <div className="text-xs uppercase text-[#4A281C]/70">Net GST Payable (Est.)</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{formatINR(summary.netTotalPayable)}</div>
          <div className="mt-1 text-xs text-[#4A281C]/65">Output minus Eligible ITC</div>
        </div>
      </div>
    </div>
  );
}
