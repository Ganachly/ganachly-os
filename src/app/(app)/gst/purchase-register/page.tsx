import { Download } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getGstPurchaseRegister } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function GstPurchaseRegisterPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const purchases = await getGstPurchaseRegister(ctx.businessId);
  const canExport = userHasPermission(ctx, "gst.export");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">GST Purchase Register</h1>
          <p className="text-sm text-[#4A281C]/70">Inward supplier bills with ITC eligibility status tracked separately.</p>
        </div>
        {canExport && (
          <Button asChild variant="outline">
            <a href="/api/v1/exports/gst?type=purchases"><Download className="mr-1.5 h-4 w-4" /> Export CSV</a>
          </Button>
        )}
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Bill / Inv #</th>
              <th className="px-4 py-3">Supplier / GSTIN</th>
              <th className="px-4 py-3 text-right">Taxable</th>
              <th className="px-4 py-3 text-right">CGST</th>
              <th className="px-4 py-3 text-right">SGST</th>
              <th className="px-4 py-3 text-right">IGST</th>
              <th className="px-4 py-3">ITC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {purchases.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">No supplier invoices recorded yet.</td></tr>
            ) : (
              purchases.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.billNumber} / {p.supplierInvoiceNumber}</td>
                  <td className="px-4 py-3">{p.supplierName} <span className="font-mono text-xs text-[#4A281C]/50">{p.supplierGstin}</span></td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(p.taxableAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(p.cgstAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(p.sgstAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(p.igstAmount)}</td>
                  <td className="px-4 py-3"><Badge variant="outline" className="capitalize text-xs">{p.itcEligibility.replace(/_/g, " ")}</Badge></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
