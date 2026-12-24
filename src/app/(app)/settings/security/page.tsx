import { PageHeader } from "@/components/shared/PageHeader";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import {
  getBusinessSettingsData,
  SecuritySettingsClient,
} from "@/modules/settings";

export const dynamic = "force-dynamic";

export default async function SettingsSecurityPage() {
  const ctx = await requirePageAuth();
  const canManagePolicy = userHasPermission(ctx, "settings.manage");
  const settings = await getBusinessSettingsData(ctx.businessId);
  const navTabs = NAV_ITEMS.find((i) => i.id === "settings")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Settings"
        description="Manage your password, TOTP two-factor authentication, and (for Owners) workspace-wide session & MFA policies."
        badge="Active"
        tabs={navTabs}
        activeHref="/settings/security"
      />
      <SecuritySettingsClient
        canManagePolicy={canManagePolicy}
        sessionTimeoutMinutes={settings?.sessionTimeoutMinutes ?? 480}
        requireMfaForAdmins={settings?.requireMfaForAdmins ?? false}
      />
    </div>
  );
}
