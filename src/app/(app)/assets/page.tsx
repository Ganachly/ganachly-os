import Link from "next/link";
import { Wrench, TrendingDown } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { AssetsClient, listAssets } from "@/modules/assets";

export const dynamic = "force-dynamic";

export default async function AssetsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "assets.view")) {
    return <AccessDeniedCard permission="assets.view" />;
  }

  const assets = await listAssets(ctx.businessId);
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Assets &amp; Equipment</h1>
          <p className="text-sm text-[#4A281C]/70">
            Track ovens, mixers, refrigeration, display counters, warranties, maintenance, and depreciation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/assets/maintenance">
              <Wrench className="mr-1.5 h-4 w-4" /> Maintenance
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/assets/depreciation">
              <TrendingDown className="mr-1.5 h-4 w-4" /> Depreciation
            </Link>
          </Button>
        </div>
      </div>

      <AssetsClient
        assets={assets}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "assets.manage")}
      />
    </div>
  );
}
