import Link from "next/link";
import { Megaphone, TicketPercent, TrendingUp } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { getMarketingAnalytics, listCampaigns, listCoupons } from "@/modules/marketing";

export const dynamic = "force-dynamic";

export default async function MarketingPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "marketing.view")) {
    return <AccessDeniedCard permission="marketing.view" />;
  }

  const [analytics, campaigns, coupons] = await Promise.all([
    getMarketingAnalytics(ctx.businessId),
    listCampaigns(ctx.businessId),
    listCoupons(ctx.businessId),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">
            Marketing &amp; Promotions
          </h1>
          <p className="text-sm text-[#4A281C]/70">
            Track seasonal campaigns, coupon codes, redemptions, and attributed ROI.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/marketing/campaigns">
              <Megaphone className="mr-1.5 h-4 w-4" /> Campaigns
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/marketing/coupons">
              <TicketPercent className="mr-1.5 h-4 w-4" /> Coupons
            </Link>
          </Button>
          <Button asChild size="sm" className="bg-[#4A281C] text-[#FFF4E3] hover:bg-[#3a1f15]">
            <Link href="/marketing/analytics">
              <TrendingUp className="mr-1.5 h-4 w-4" /> Analytics
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Campaigns</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold font-mono text-[#4A281C]">{campaigns.length}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Active Coupons</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold font-mono text-[#4A281C]">
            {coupons.filter((c) => c.isActive).length}
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Spend</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold font-mono text-[#4A281C]">
            {formatINR(analytics.totalSpend)}
          </CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Attributed Revenue</CardTitle></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-[#4A281C]">
              {formatINR(analytics.totalAttributedRevenue)}
            </div>
            <p className="text-xs text-[#4A281C]/60">
              {analytics.totalRedemptions} redemptions · ROI {analytics.overallRoiPercent}%
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
