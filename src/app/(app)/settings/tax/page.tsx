import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { TaxRatesClient, listTaxRates } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function SettingsTaxPage() {
  const ctx = await requirePageAuth();
  if (
    !userHasPermission(ctx, "settings.view") &&
    !userHasPermission(ctx, "gst.view") &&
    !userHasPermission(ctx, "gst.manage_rates")
  ) {
    return <AccessDeniedCard permission="settings.view" />;
  }
  const rates = await listTaxRates(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Tax (GST) Settings</h1>
        <p className="text-sm text-[#4A281C]/70">
          Effective-dated GST slabs and HSN/SAC defaults for Haryana (06). Always verify classifications with your CA.
        </p>
      </div>
      <TaxRatesClient
        rates={rates}
        canManage={
          userHasPermission(ctx, "gst.manage_rates") ||
          userHasPermission(ctx, "settings.manage")
        }
      />
    </div>
  );
}
