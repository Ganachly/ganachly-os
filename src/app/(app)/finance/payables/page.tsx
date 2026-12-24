import Link from "next/link";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listSupplierInvoices } from "@/modules/purchases";

export const dynamic = "force-dynamic";

export default async function FinancePayablesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const bills = (await listSupplierInvoices(ctx.businessId)).filter(
    (b) => Number(b.balanceDue) > 0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Accounts Payable</h1>
          <p className="text-sm text-[#4A281C]/70">
            Unpaid and partially paid supplier bills.
          </p>
        </div>
        <Link href="/purchases/invoices" className="text-sm font-medium text-[#C58B55] hover:underline">
          Record payment →
        </Link>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Bill # / Inv #</th>
              <th className="px-4 py-3">Supplier</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Balance Due</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {bills.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No outstanding supplier payables.
                </td>
              </tr>
            ) : (
              bills.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono text-xs">{b.internalBillNumber} ({b.supplierInvoiceNumber})</td>
                  <td className="px-4 py-3 font-medium text-[#4A281C]">{b.supplierName}</td>
                  <td className="px-4 py-3 text-xs">{b.dueDate ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(b.totalAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-rose-800">{formatINR(b.balanceDue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
