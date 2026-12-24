import { PageHeader } from "@/components/shared/PageHeader";
import { AccessDeniedCard } from "@/components/shared/AccessDeniedCard";
import { NAV_ITEMS } from "@/config/navigation";
import { requirePageAuth, userHasPermission } from "@/lib/auth/session";
import { listRolesAndPermissions, RolesMatrixManager } from "@/modules/settings";

export const dynamic = "force-dynamic";

export default async function SettingsRolesPage() {
  const ctx = await requirePageAuth();
  const canView =
    userHasPermission(ctx, "roles.view") || userHasPermission(ctx, "roles.manage");
  if (!canView) {
    return <AccessDeniedCard permission="roles.view" />;
  }

  const canManage = userHasPermission(ctx, "roles.manage");
  const { roles, permissions } = await listRolesAndPermissions(ctx.businessId);
  const navTabs = NAV_ITEMS.find((i) => i.id === "settings")?.children ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        description="Inspect the 9 built-in bakery roles, create custom roles, and manage granular module permissions enforced in PostgreSQL RLS."
        badge={`${roles.length} Roles · ${permissions.length} Permissions`}
        tabs={navTabs}
        activeHref="/settings/roles"
      />
      <RolesMatrixManager
        canManage={canManage}
        roles={roles}
        permissions={permissions}
      />
    </div>
  );
}
