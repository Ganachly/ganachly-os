import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { getAdminKeyStatus } from "@/lib/env";
import { listStaffAndInvitations, UsersManager } from "@/modules/settings";

export const dynamic = "force-dynamic";

export default async function SettingsUsersPage() {
  const ctx = await requirePageAuth();
  const canView =
    userHasPermission(ctx, "users.view") || userHasPermission(ctx, "users.manage");
  if (!canView) {
    return <AccessDeniedCard permission="users.view" />;
  }

  const canManage = userHasPermission(ctx, "users.manage");
  const { staff, invitations, roles, locations } = await listStaffAndInvitations(
    ctx.businessId
  );
  const navTabs = NAV_ITEMS.find((i) => i.id === "settings")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Owner-controlled staff accounts, pre-authorised invitations, role assignments, and activation controls. Public signup is disabled."
        badge={canManage ? "Admin Access" : "Read Only"}
        tabs={navTabs}
        activeHref="/settings/users"
      />
      <UsersManager
        currentUserId={ctx.userId}
        canManage={canManage}
        adminKeyStatus={getAdminKeyStatus()}
        staff={staff}
        invitations={invitations}
        roles={roles}
        locations={locations}
      />
    </div>
  );
}
