import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getGstOverviewData } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function Gstr1WorkingPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const { summary, hsnSummary } = await getGstOverviewData(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">GSTR-1 Working Report</h1>
        <p className="text-sm text-[#4A281C]/70">
          Working report for accountant review only — not direct GSTN return filing.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4"><div className="text-xs text-[#4A281C]/60">Taxable Outward</div><div className="font-mono text-lg font-bold">{formatINR(summary.salesTaxable)}</div></div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4"><div className="text-xs text-[#4A281C]/60">CGST</div><div className="font-mono text-lg font-bold">{formatINR(summary.outputCgst)}</div></div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4"><div className="text-xs text-[#4A281C]/60">SGST</div><div className="font-mono text-lg font-bold">{formatINR(summary.outputSgst)}</div></div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4"><div className="text-xs text-[#4A281C]/60">IGST</div><div className="font-mono text-lg font-bold">{formatINR(summary.outputIgst)}</div></div>
      </div>

      <section className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <div className="border-b border-[#4A281C]/10 px-5 py-3 font-semibold text-[#4A281C]">HSN / SAC Summary</div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FFF4E3]/50 text-xs uppercase text-[#4A281C]/70">
            <tr>
              <th className="px-4 py-2.5">HSN / SAC</th>
              <th className="px-4 py-2.5 text-right">Rate %</th>
              <th className="px-4 py-2.5 text-right">Taxable Value</th>
              <th className="px-4 py-2.5 text-right">CGST</th>
              <th className="px-4 py-2.5 text-right">SGST</th>
              <th className="px-4 py-2.5 text-right">IGST</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {hsnSummary.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[#4A281C]/60">No invoice line items yet.</td></tr>
            ) : (
              hsnSummary.map((h) => (
                <tr key={`${h.hsnSacCode}-${h.ratePercent}`}>
                  <td className="px-4 py-2 font-mono">{h.hsnSacCode}</td>
                  <td className="px-4 py-2 text-right font-mono">{h.ratePercent}%</td>
                  <td className="px-4 py-2 text-right font-mono">{formatINR(h.taxableValue)}</td>
                  <td className="px-4 py-2 text-right font-mono">{formatINR(h.cgstAmount)}</td>
                  <td className="px-4 py-2 text-right font-mono">{formatINR(h.sgstAmount)}</td>
                  <td className="px-4 py-2 text-right font-mono">{formatINR(h.igstAmount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
