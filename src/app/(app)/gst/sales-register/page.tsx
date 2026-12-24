import { Download } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Button } from "@/components/ui/button";
import { getGstSalesRegister } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function GstSalesRegisterPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const sales = await getGstSalesRegister(ctx.businessId);
  const canExport = userHasPermission(ctx, "gst.export");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">GST Sales Register</h1>
          <p className="text-sm text-[#4A281C]/70">Outward supply invoices with CGST/SGST/IGST breakdown.</p>
        </div>
        {canExport && (
          <Button asChild variant="outline">
            <a href="/api/v1/exports/gst?type=sales"><Download className="mr-1.5 h-4 w-4" /> Export CSV</a>
          </Button>
        )}
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Invoice # / Date</th>
              <th className="px-4 py-3">Customer / POS</th>
              <th className="px-4 py-3 text-right">Taxable</th>
              <th className="px-4 py-3 text-right">CGST</th>
              <th className="px-4 py-3 text-right">SGST</th>
              <th className="px-4 py-3 text-right">IGST</th>
              <th className="px-4 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {sales.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">No sales invoices issued yet.</td></tr>
            ) : (
              sales.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-mono text-xs">{s.invoiceNumber} · {s.invoiceDate}</td>
                  <td className="px-4 py-3">{s.customerName} <span className="text-xs text-[#4A281C]/50">({s.placeOfSupplyStateCode})</span></td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.taxableAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.cgstAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.sgstAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(s.igstAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold">{formatINR(s.totalAmount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
