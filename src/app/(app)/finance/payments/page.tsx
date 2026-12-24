import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { formatISTDate } from "@/lib/datetime";
import { listRecentPayments } from "@/modules/finance";

export const dynamic = "force-dynamic";

export default async function FinancePaymentsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "finance.view")) {
    return <AccessDeniedCard permission="finance.view" />;
  }
  const { customerPayments, supplierPayments } = await listRecentPayments(ctx.businessId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Payment Register</h1>
        <p className="text-sm text-[#4A281C]/70">
          Separate inflows (customer payments) and outflows (supplier payments).
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold text-emerald-800">Customer Receipts (Inflows)</h2>
          {customerPayments.length === 0 ? (
            <p className="text-sm text-[#4A281C]/60">No customer payments recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#4A281C]/10 text-sm">
              {customerPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-mono text-xs font-semibold">{p.number}</div>
                    <div className="text-xs text-[#4A281C]/60">{formatISTDate(p.date)} · {p.method.toUpperCase()}</div>
                  </div>
                  <div className="font-mono font-semibold text-emerald-700">+{formatINR(p.amount)}</div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
          <h2 className="mb-3 font-semibold text-rose-800">Supplier Payments (Outflows)</h2>
          {supplierPayments.length === 0 ? (
            <p className="text-sm text-[#4A281C]/60">No supplier payments recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#4A281C]/10 text-sm">
              {supplierPayments.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2">
                  <div>
                    <div className="font-mono text-xs font-semibold">{p.number}</div>
                    <div className="text-xs text-[#4A281C]/60">{p.date} · {p.method.toUpperCase()}</div>
                  </div>
                  <div className="font-mono font-semibold text-rose-700">-{formatINR(p.amount)}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
