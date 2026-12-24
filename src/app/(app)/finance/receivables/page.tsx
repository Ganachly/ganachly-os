import Link from "next/link";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { listCustomerReceivables } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinanceReceivablesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const rows = await listCustomerReceivables(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Accounts Receivable</h1>
        <p className="text-sm text-[#4A281C]/70">
          Open customer order balances awaiting payment.
        </p>
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#4A281C]/15 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#4A281C]/10 bg-[#FFF4E3]/60 text-xs font-semibold uppercase text-[#4A281C]/75">
            <tr>
              <th className="px-4 py-3">Order # / Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-right">Paid</th>
              <th className="px-4 py-3 text-right">Balance Due</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A281C]/10">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-[#4A281C]/60">
                  No pending customer receivables.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <Link href={`/orders/${r.id}`} className="font-mono font-medium text-[#4A281C] hover:underline">
                      {r.orderNumber}
                    </Link>
                    <div className="text-xs text-[#4A281C]/60">{r.orderDate}</div>
                  </td>
                  <td className="px-4 py-3">{r.customerName}</td>
                  <td className="px-4 py-3 text-right font-mono">{formatINR(r.totalAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-700">{formatINR(r.paidAmount)}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-rose-800">{formatINR(r.balanceDue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
