import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { formatINR } from "@/lib/decimal";
import { MarketingAnalyticsClient, getMarketingAnalytics } from "@/modules/marketing";

export const dynamic = "force-dynamic";

export default async function MarketingAnalyticsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "marketing.view")) {
    return <AccessDeniedCard permission="marketing.view" />;
  }

  const data = await getMarketingAnalytics(ctx.businessId);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm">
        <Link href="/marketing">
          <ArrowLeft className="mr-1 h-4 w-4" /> Marketing
        </Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Marketing Analytics</h1>
        <p className="text-sm text-[#4A281C]/70">
          Campaign ROI, ROAS, discounts granted, and spend vs attributed order revenue.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Total Spend</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{formatINR(data.totalSpend)}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Attributed Rev.</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{formatINR(data.totalAttributedRevenue)}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Discounts Given</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{formatINR(data.totalDiscountGiven)}</CardContent>
        </Card>
        <Card className="border-[#4A281C]/15">
          <CardHeader className="pb-2"><CardTitle className="text-xs uppercase text-[#4A281C]/65">Overall ROI</CardTitle></CardHeader>
          <CardContent className="text-xl font-bold font-mono">{data.overallRoiPercent}%</CardContent>
        </Card>
      </div>
      <MarketingAnalyticsClient campaigns={data.campaigns} />
    </div>
  );
}
