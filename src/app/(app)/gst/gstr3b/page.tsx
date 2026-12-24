import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getGstOverviewData } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function Gstr3bWorkingPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const { summary } = await getGstOverviewData(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">GSTR-3B Working Summary</h1>
        <p className="text-sm text-[#4A281C]/70">
          Estimated net tax liability (Output Tax minus Verified Eligible ITC). For CA review only.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Component</th>
              <th className="px-4 py-3 text-right">Output Tax</th>
              <th className="px-4 py-3 text-right">Eligible ITC</th>
              <th className="px-4 py-3 text-right">Net Payable / (Credit)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10 font-mono">
            <tr>
              <td className="px-4 py-3 font-sans font-medium">CGST</td>
              <td className="px-4 py-3 text-right">{formatINR(summary.outputCgst)}</td>
              <td className="px-4 py-3 text-right text-emerald-700">{formatINR(summary.eligibleItcCgst)}</td>
              <td className="px-4 py-3 text-right font-semibold">{formatINR(summary.netCgstPayable)}</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-sans font-medium">SGST</td>
              <td className="px-4 py-3 text-right">{formatINR(summary.outputSgst)}</td>
              <td className="px-4 py-3 text-right text-emerald-700">{formatINR(summary.eligibleItcSgst)}</td>
              <td className="px-4 py-3 text-right font-semibold">{formatINR(summary.netSgstPayable)}</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-sans font-medium">IGST</td>
              <td className="px-4 py-3 text-right">{formatINR(summary.outputIgst)}</td>
              <td className="px-4 py-3 text-right text-emerald-700">{formatINR(summary.eligibleItcIgst)}</td>
              <td className="px-4 py-3 text-right font-semibold">{formatINR(summary.netIgstPayable)}</td>
            </tr>
          </tbody>
          <tfoot className="border-t-2 border-[#4A281C]/20 bg-[#FFF4E3]/40 font-mono font-bold">
            <tr>
              <td className="px-4 py-3 font-sans">Total</td>
              <td className="px-4 py-3 text-right">{formatINR(summary.totalOutputTax)}</td>
              <td className="px-4 py-3 text-right text-emerald-800">{formatINR(summary.totalEligibleItc)}</td>
              <td className="px-4 py-3 text-right">{formatINR(summary.netTotalPayable)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
