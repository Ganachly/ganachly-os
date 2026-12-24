import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  SupplierInvoicesClient,
  listSupplierInvoices,
  listSuppliers,
} from "@/modules/purchases";

export const dynamic = "force-dynamic";

export default async function PurchaseInvoicesPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "purchases.view")) {
    return <AccessDeniedCard permission="purchases.view" />;
  }
  const [invoices, suppliers] = await Promise.all([
    listSupplierInvoices(ctx.businessId),
    listSuppliers(ctx.businessId),
  ]);
  const todayIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Supplier Invoices & Payments</h1>
        <p className="text-sm text-[#4A281C]/70">
          Tracks ITC eligibility separately, auto-posts balanced AP journals, and blocks overpayments.
        </p>
      </div>
      <SupplierInvoicesClient
        invoices={invoices}
        suppliers={suppliers}
        canCreate={
          userHasPermission(ctx, "purchases.create") ||
          userHasPermission(ctx, "finance.post_journal")
        }
        canPay={
          userHasPermission(ctx, "finance.post_journal") ||
          userHasPermission(ctx, "finance.manage_expenses")
        }
        todayIso={todayIso}
      />
    </div>
  );
}
