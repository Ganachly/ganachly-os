import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  CouponsClient,
  listCampaigns,
  listCouponRedemptions,
  listCoupons,
} from "@/modules/marketing";

export const dynamic = "force-dynamic";

export default async function MarketingCouponsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "marketing.view")) {
    return <AccessDeniedCard permission="marketing.view" />;
  }

  const [coupons, campaigns, redemptions] = await Promise.all([
    listCoupons(ctx.businessId),
    listCampaigns(ctx.businessId),
    listCouponRedemptions(ctx.businessId),
  ]);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm">
        <Link href="/marketing">
          <ArrowLeft className="mr-1 h-4 w-4" /> Marketing
        </Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Coupons</h1>
        <p className="text-sm text-[#4A281C]/70">
          Configure discount codes, minimum order thresholds, usage caps, and atomic redemptions.
        </p>
      </div>
      <CouponsClient
        coupons={coupons}
        campaigns={campaigns}
        redemptions={redemptions}
        canManage={userHasPermission(ctx, "marketing.manage")}
      />
    </div>
  );
}
