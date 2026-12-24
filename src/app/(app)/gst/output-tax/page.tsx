import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getGstOverviewData } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function GstOutputTaxPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const { summary } = await getGstOverviewData(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Output Tax Summary</h1>
        <p className="text-sm text-[#4A281C]/70">CGST, SGST, and IGST collected on outward sales invoices.</p>
      </div>
      <div className="max-w-xl rounded-xl border border-[#4A281C]/15 bg-white p-6 shadow-sm space-y-3 text-sm">
        <div className="flex justify-between"><span>Outward Taxable Value</span><span className="font-mono font-semibold">{formatINR(summary.salesTaxable)}</span></div>
        <div className="flex justify-between"><span>Output CGST</span><span className="font-mono">{formatINR(summary.outputCgst)}</span></div>
        <div className="flex justify-between"><span>Output SGST</span><span className="font-mono">{formatINR(summary.outputSgst)}</span></div>
        <div className="flex justify-between"><span>Output IGST</span><span className="font-mono">{formatINR(summary.outputIgst)}</span></div>
        <div className="flex justify-between border-t-2 border-[#4A281C]/20 pt-3 text-base font-bold text-[#4A281C]">
          <span>Total Output GST</span>
          <span className="font-mono">{formatINR(summary.totalOutputTax)}</span>
        </div>
      </div>
    </div>
  );
}
