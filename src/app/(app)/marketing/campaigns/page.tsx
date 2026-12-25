import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { CampaignsClient, listCampaigns } from "@/modules/marketing";

export const dynamic = "force-dynamic";

export default async function MarketingCampaignsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "marketing.view")) {
    return <AccessDeniedCard permission="marketing.view" />;
  }

  const campaigns = await listCampaigns(ctx.businessId);
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm">
        <Link href="/marketing">
          <ArrowLeft className="mr-1 h-4 w-4" /> Marketing
        </Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Campaigns</h1>
        <p className="text-sm text-[#4A281C]/70">
          Plan seasonal, exhibition, and social promotions with spend and attribution tracking.
        </p>
      </div>
      <CampaignsClient
        campaigns={campaigns}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "marketing.manage")}
      />
    </div>
  );
}
