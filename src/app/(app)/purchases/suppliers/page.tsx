import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { SuppliersClient, listSuppliers } from "@/modules/purchases";

export const dynamic = "force-dynamic";

export default async function PurchaseSuppliersPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "purchases.view")) {
    return <AccessDeniedCard permission="purchases.view" />;
  }
  const suppliers = await listSuppliers(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Suppliers</h1>
        <p className="text-sm text-[#4A281C]/70">
          Maintain vendor contacts, GSTIN, state codes, and credit payment terms.
        </p>
      </div>
      <SuppliersClient
        suppliers={suppliers}
        canManage={userHasPermission(ctx, "purchases.create")}
      />
    </div>
  );
}
