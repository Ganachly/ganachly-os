import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  BusinessSettingsForm,
  getBusinessSettingsData,
} from "@/modules/settings";

export const dynamic = "force-dynamic";

export default async function SettingsBusinessPage() {
  const ctx = await requirePageAuth();
  if (!userHasPermission(ctx, "settings.view")) {
    return <AccessDeniedCard permission="settings.view" />;
  }

  const initial = await getBusinessSettingsData(ctx.businessId);
  const canManage = userHasPermission(ctx, "settings.manage");
  const navTabs = NAV_ITEMS.find((i) => i.id === "settings")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Settings"
        description="Configure Ganachly legal details, GSTIN, FSSAI number, default state code, numbering prefixes, and negative-stock policy."
        badge={canManage ? "Editable" : "Read Only"}
        tabs={navTabs}
        activeHref="/settings/business"
      />
      {initial ? (
        <BusinessSettingsForm initial={initial} canManage={canManage} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Business settings record could not be loaded.
        </p>
      )}
    </div>
  );
}
