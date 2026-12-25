import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { Button } from "@/components/ui/button";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  MaintenanceClient,
  listAssetMaintenance,
  listAssets,
} from "@/modules/assets";

export const dynamic = "force-dynamic";

export default async function AssetMaintenancePage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "assets.view")) {
    return <AccessDeniedCard permission="assets.view" />;
  }

  const [assets, records] = await Promise.all([
    listAssets(ctx.businessId),
    listAssetMaintenance(ctx.businessId),
  ]);
  const todayIST = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/assets">
            <ArrowLeft className="mr-1 h-4 w-4" /> Assets
          </Link>
        </Button>
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#4A281C]">Maintenance Schedule</h1>
        <p className="text-sm text-[#4A281C]/70">
          Log repairs, preventive servicing, calibrations, and warranty claims for bakery equipment.
        </p>
      </div>
      <MaintenanceClient
        assets={assets}
        records={records}
        defaultDate={todayIST}
        canManage={userHasPermission(ctx, "assets.manage")}
      />
    </div>
  );
}
