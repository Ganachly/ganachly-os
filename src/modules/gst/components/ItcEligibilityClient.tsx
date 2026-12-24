"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/decimal";
import { updateItcEligibilityAction } from "../actions";
import type { GstPurchaseLineRow } from "../types";

interface Props {
  purchases: GstPurchaseLineRow[];
  canManage: boolean;
}

export function ItcEligibilityClient({ purchases, canManage }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function setStatus(id: string, status: "eligible" | "ineligible" | "pending_review") {
    startTransition(async () => {
      const res = await updateItcEligibilityAction({
        supplierInvoiceId: id,
        itcEligibility: status,
        itcReason: `Updated to ${status} via ITC register`,
      });
      if (!res.ok) {
        toast.error(res.error.message);
        return;
      }
      toast.success("ITC eligibility updated.");
      router.refresh();
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
          <tr>
            <th className="px-4 py-3">Bill # / Date</th>
            <th className="px-4 py-3">Supplier / GSTIN</th>
            <th className="px-4 py-3 text-right">Taxable</th>
            <th className="px-4 py-3 text-right">CGST</th>
            <th className="px-4 py-3 text-right">SGST</th>
            <th className="px-4 py-3 text-right">IGST</th>
            <th className="px-4 py-3">ITC Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#4A281C]/10">
          {purchases.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-[#4A281C]/60">
                No supplier invoices recorded yet.
              </td>
            </tr>
          ) : (
            purchases.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <div className="font-mono text-xs font-semibold">{p.billNumber}</div>
                  <div className="text-xs text-[#4A281C]/60">{p.invoiceDate}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-[#4A281C]">{p.supplierName}</div>
                  <div className="font-mono text-xs text-[#4A281C]/60">{p.supplierGstin || "Unregistered"}</div>
                </td>
                <td className="px-4 py-3 text-right font-mono">{formatINR(p.taxableAmount)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatINR(p.cgstAmount)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatINR(p.sgstAmount)}</td>
                <td className="px-4 py-3 text-right font-mono">{formatINR(p.igstAmount)}</td>
                <td className="px-4 py-3">
                  {canManage ? (
                    <select
                      disabled={isPending}
                      value={p.itcEligibility}
                      onChange={(e) =>
                        setStatus(p.id, e.target.value as "eligible" | "ineligible" | "pending_review")
                      }
                      className="h-8 rounded border border-input bg-white px-2 text-xs"
                    >
                      <option value="pending_review">Pending Review</option>
                      <option value="eligible">Eligible</option>
                      <option value="ineligible">Ineligible</option>
                    </select>
                  ) : (
                    <Badge variant="outline" className="capitalize text-xs">
                      {p.itcEligibility.replace(/_/g, " ")}
                    </Badge>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
