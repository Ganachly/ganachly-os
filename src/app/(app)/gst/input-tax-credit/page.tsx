import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { ItcEligibilityClient, getGstPurchaseRegister } from "@/modules/gst";

export const dynamic = "force-dynamic";

export default async function GstItcPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "gst.view")) {
    return <AccessDeniedCard permission="gst.view" />;
  }
  const purchases = await getGstPurchaseRegister(ctx.businessId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Input Tax Credit (ITC) Tracker</h1>
        <p className="text-sm text-[#4A281C]/70">
          Review and classify eligible, ineligible, or pending-review ITC separately from bill entry.
        </p>
      </div>
      <ItcEligibilityClient
        purchases={purchases}
        canManage={
          userHasPermission(ctx, "gst.manage_rates") ||
          userHasPermission(ctx, "finance.post_journal")
        }
      />
    </div>
  );
}
