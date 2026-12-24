import Link from "next/link";
import { ClipboardList, FileText, PackageCheck, Users } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { Button } from "@/components/ui/button";
import { getPurchasingSummaryStats, listPurchaseOrders } from "@/modules/purchases";

export const dynamic = "force-dynamic";

export default async function PurchasesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "purchases.view")) {
    return <AccessDeniedCard permission="purchases.view" />;
  }

  const [stats, orders] = await Promise.all([
    getPurchasingSummaryStats(ctx.businessId),
    listPurchaseOrders(ctx.businessId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Purchasing & Suppliers</h1>
          <p className="text-sm text-[#4A281C]/70">
            POs never inflate stock; inventory updates strictly via Goods Receipt Notes (GRN).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/purchases/suppliers"><Users className="mr-1.5 h-4 w-4" /> Suppliers</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/purchases/orders"><ClipboardList className="mr-1.5 h-4 w-4" /> Orders</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/purchases/invoices"><FileText className="mr-1.5 h-4 w-4" /> Bills</Link>
          </Button>
          <Button asChild className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Link href="/purchases/receiving"><PackageCheck className="mr-1.5 h-4 w-4" /> Receive GRN</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase text-[#4A281C]/60">Active Suppliers</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{stats.activeSuppliers}</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase text-[#4A281C]/60">Open POs</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{stats.openPoCount}</div>
        </div>
        <div className="rounded-xl border border-[#4A281C]/15 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium uppercase text-[#4A281C]/60">GRNs Posted</div>
          <div className="mt-1 text-2xl font-bold text-[#4A281C]">{stats.grnCount}</div>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
          <div className="text-xs font-medium uppercase text-rose-800">Supplier Payables</div>
          <div className="mt-1 text-2xl font-bold text-rose-900">{formatINR(stats.totalPayables)}</div>
          <div className="mt-1 text-xs text-rose-800/75">{stats.overdueBillsCount} overdue bill(s)</div>
        </div>
      </div>

      <section className="rounded-xl border border-[#4A281C]/15 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-[#4A281C]">Recent Purchase Orders</h2>
          <Link href="/purchases/orders" className="text-xs font-medium text-[#C58B55] hover:underline">Manage all →</Link>
        </div>
        {orders.length === 0 ? (
          <p className="py-6 text-sm text-[#4A281C]/60">No purchase orders created yet.</p>
        ) : (
          <div className="divide-y divide-[#4A281C]/10 text-sm">
            {orders.slice(0, 6).map((po) => (
              <div key={po.id} className="flex items-center justify-between py-2.5">
                <div>
                  <div className="font-mono font-medium text-[#4A281C]">{po.poNumber} · {po.supplierName}</div>
                  <div className="text-xs text-[#4A281C]/60">{po.orderDate} · {po.status.replace(/_/g, " ")}</div>
                </div>
                <div className="font-mono font-semibold text-[#4A281C]">{formatINR(po.totalAmount)}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
