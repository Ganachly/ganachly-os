import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listPosShifts, ShiftsManager } from "@/modules/pos";

export const dynamic = "force-dynamic";

export default async function PosShiftsPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "pos.view")) {
    return <AccessDeniedCard permission="pos.view" />;
  }

  const shifts = await listPosShifts(ctx.businessId);
  const tabs = NAV_ITEMS.find((i) => i.id === "pos")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cash Shifts & Drawer Reconciliation"
        description="Track opening float, expected cash from cash sales, counted cash, and variance at shift close."
        badge="Decimal-safe Cash"
        tabs={tabs}
        activeHref="/pos/shifts"
      />
      <ShiftsManager
        shifts={shifts}
        canManage={userHasPermission(ctx, "pos.shift_manage")}
      />
    </div>
  );
}
