import "server-only";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import {
  evaluatePermission,
  resolveEffectivePermissions,
} from "@/lib/auth/rbac";
import { createModuleLogger } from "@/lib/logger";

const logger = createModuleLogger("auth");

export interface UserContext {
  userId: string;
  email: string;
  fullName: string;
  businessId: string;
  businessName: string;
  defaultLocationId: string | null;
  isActive: boolean;
  isOwner: boolean;
  roleCodes: string[];
  roleNames: string[];
  permissions: string[];
}

export interface UserNavSummary {
  userId: string;
  email: string;
  fullName: string;
  businessName: string;
  roleLabel: string;
  permissions: string[];
}

export async function getCurrentUserContext(): Promise<UserContext | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, business_id, default_location_id, email, full_name, is_active, businesses(name)"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || !profile.is_active) {
    return null;
  }

  const [userRolesRes, userPermsRes, allPermsRes] = await Promise.all([
    supabase
      .from("user_roles")
      .select("role_id, roles(code, name, is_active)")
      .eq("user_id", user.id)
      .eq("business_id", profile.business_id),
    supabase
      .from("user_permissions")
      .select("effect, permissions(code)")
      .eq("user_id", user.id)
      .eq("business_id", profile.business_id),
    supabase.from("permissions").select("code"),
  ]);

  const roleCodes: string[] = [];
  const roleNames: string[] = [];
  const activeRoleIds: string[] = [];

  for (const row of userRolesRes.data ?? []) {
    const role = row.roles as {
      code: string;
      name: string;
      is_active: boolean;
    } | null;
    if (role?.is_active) {
      roleCodes.push(role.code);
      roleNames.push(role.name);
      activeRoleIds.push(row.role_id);
    }
  }

  const rolePermissionCodes: string[] = [];
  if (activeRoleIds.length > 0 && !roleCodes.includes("owner")) {
    const { data: rpRows } = await supabase
      .from("role_permissions")
      .select("permissions(code)")
      .in("role_id", activeRoleIds)
      .eq("business_id", profile.business_id);

    for (const rp of rpRows ?? []) {
      const perm = rp.permissions as { code: string } | null;
      if (perm?.code) {
        rolePermissionCodes.push(perm.code);
      }
    }
  }

  const userAllow: string[] = [];
  const userDeny: string[] = [];
  for (const row of userPermsRes.data ?? []) {
    const perm = row.permissions as { code: string } | null;
    if (!perm?.code) continue;
    if (row.effect === "allow") userAllow.push(perm.code);
    if (row.effect === "deny") userDeny.push(perm.code);
  }

  const allPermissionCodes = (allPermsRes.data ?? []).map((p) => p.code);
  const permissions = resolveEffectivePermissions(
    {
      isActive: profile.is_active,
      roleCodes,
      rolePermissions: rolePermissionCodes,
      userAllow,
      userDeny,
    },
    allPermissionCodes
  );

  const biz = profile.businesses as { name: string } | null;

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    businessId: profile.business_id,
    businessName: biz?.name ?? "Ganachly",
    defaultLocationId: profile.default_location_id,
    isActive: profile.is_active,
    isOwner: roleCodes.includes("owner"),
    roleCodes,
    roleNames,
    permissions,
  };
}

export function userHasPermission(
  ctx: UserContext,
  permissionCode: string
): boolean {
  return evaluatePermission(
    {
      isActive: ctx.isActive,
      roleCodes: ctx.roleCodes,
      rolePermissions: ctx.permissions,
    },
    permissionCode
  );
}

export async function requirePageAuth(): Promise<UserContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    redirect("/login");
  }
  return ctx;
}

export async function requireApiAuth(): Promise<UserContext> {
  const ctx = await getCurrentUserContext();
  if (!ctx) {
    throw new UnauthorizedError("Please sign in to continue.", "auth");
  }
  return ctx;
}

export async function requirePermission(
  permissionCode: string
): Promise<UserContext> {
  const ctx = await requireApiAuth();
  if (!userHasPermission(ctx, permissionCode)) {
    logger.warn("Permission denied", {
      operation: "requirePermission",
      userId: ctx.userId,
      businessId: ctx.businessId,
      permissionCode,
    });
    throw new ForbiddenError(
      `Missing required permission: ${permissionCode}`,
      "auth"
    );
  }
  return ctx;
}
