"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/session";
import { canMutateUserStatus } from "@/lib/auth/rbac";
import { recordAuditLog } from "@/lib/audit";
import { toSafeClientError, type ActionResult } from "@/lib/errors";
import {
  createRoleSchema,
  toggleFeatureFlagSchema,
  updateBusinessSettingsSchema,
  updateRolePermissionsSchema,
  updateSecurityPolicySchema,
  updateUserRolesSchema,
  updateUserStatusSchema,
  type CreateRoleInput,
  type ToggleFeatureFlagInput,
  type UpdateBusinessSettingsInput,
  type UpdateSecurityPolicyInput,
} from "./schemas";

export async function toggleUserActiveAction(input: {
  userId: string;
  isActive: boolean;
}): Promise<ActionResult<{ userId: string; isActive: boolean }>> {
  try {
    const ctx = await requirePermission("users.manage");
    const parsed = updateUserStatusSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid user update request." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: ownerRole } = await supabase
      .from("roles")
      .select("id")
      .eq("business_id", ctx.businessId)
      .eq("code", "owner")
      .maybeSingle();

    let targetIsOwner = false;
    let activeOwnerCount = 0;

    if (ownerRole) {
      const { data: ownerAssignments } = await supabase
        .from("user_roles")
        .select("user_id, profiles!user_roles_user_id_fkey!inner(is_active)")
        .eq("business_id", ctx.businessId)
        .eq("role_id", ownerRole.id);

      for (const row of ownerAssignments ?? []) {
        const prof = row.profiles as { is_active: boolean } | null;
        if (row.user_id === parsed.data.userId) targetIsOwner = true;
        if (prof?.is_active) activeOwnerCount += 1;
      }
    }

    const check = canMutateUserStatus({
      actorUserId: ctx.userId,
      targetUserId: parsed.data.userId,
      targetIsOwner,
      activeOwnerCount,
      nextIsActive: parsed.data.isActive,
    });

    if (!check.allowed) {
      return {
        ok: false,
        error: { code: "CONFLICT", message: check.reason ?? "Action blocked." },
      };
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        is_active: parsed.data.isActive,
        deactivated_at: parsed.data.isActive ? null : new Date().toISOString(),
        deactivated_by: parsed.data.isActive ? null : ctx.userId,
      })
      .eq("id", parsed.data.userId)
      .eq("business_id", ctx.businessId);

    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "users",
      action: parsed.data.isActive ? "user_activated" : "user_deactivated",
      entityType: "profile",
      entityId: parsed.data.userId,
      severity: parsed.data.isActive ? "info" : "warning",
      afterData: { is_active: parsed.data.isActive },
    });

    revalidatePath("/settings/users");
    return { ok: true, data: parsed.data };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateUserRolesAction(input: {
  userId: string;
  roleIds: string[];
}): Promise<ActionResult<{ userId: string }>> {
  try {
    const ctx = await requirePermission("users.manage");
    const parsed = updateUserRolesSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Select at least one valid role.",
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: existing } = await supabase
      .from("user_roles")
      .select("role_id")
      .eq("user_id", parsed.data.userId)
      .eq("business_id", ctx.businessId);

    const prevIds = (existing ?? []).map((r) => r.role_id);

    await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", parsed.data.userId)
      .eq("business_id", ctx.businessId);

    const { error } = await supabase.from("user_roles").insert(
      parsed.data.roleIds.map((roleId) => ({
        user_id: parsed.data.userId,
        role_id: roleId,
        business_id: ctx.businessId,
        assigned_by: ctx.userId,
      }))
    );

    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "users",
      action: "user_roles_updated",
      entityType: "profile",
      entityId: parsed.data.userId,
      severity: "warning",
      beforeData: { role_ids: prevIds },
      afterData: { role_ids: parsed.data.roleIds },
    });

    revalidatePath("/settings/users");
    return { ok: true, data: { userId: parsed.data.userId } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function createCustomRoleAction(
  input: CreateRoleInput
): Promise<ActionResult<{ id: string }>> {
  try {
    const ctx = await requirePermission("roles.manage");
    const parsed = createRoleSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the role fields.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from("roles")
      .insert({
        business_id: ctx.businessId,
        code: parsed.data.code,
        name: parsed.data.name,
        description: parsed.data.description,
        is_system: false,
        is_active: true,
      })
      .select("id")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: {
          code: "CONFLICT",
          message: "Could not create role (code may already exist).",
        },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "roles",
      action: "role_created",
      entityType: "role",
      entityId: data.id,
      severity: "info",
      afterData: { code: parsed.data.code, name: parsed.data.name },
    });

    revalidatePath("/settings/roles");
    return { ok: true, data: { id: data.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateRolePermissionsAction(input: {
  roleId: string;
  permissionIds: string[];
}): Promise<ActionResult<{ roleId: string }>> {
  try {
    const ctx = await requirePermission("roles.manage");
    const parsed = updateRolePermissionsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid permission selection." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { data: role } = await supabase
      .from("roles")
      .select("id, code")
      .eq("id", parsed.data.roleId)
      .eq("business_id", ctx.businessId)
      .maybeSingle();

    if (!role) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Role not found." } };
    }

    if (role.code === "owner") {
      return {
        ok: false,
        error: {
          code: "CONFLICT",
          message: "Owner / Super Admin permissions are locked to prevent lockout.",
        },
      };
    }

    await supabase
      .from("role_permissions")
      .delete()
      .eq("role_id", role.id)
      .eq("business_id", ctx.businessId);

    if (parsed.data.permissionIds.length > 0) {
      const { error } = await supabase.from("role_permissions").insert(
        parsed.data.permissionIds.map((permissionId) => ({
          role_id: role.id,
          permission_id: permissionId,
          business_id: ctx.businessId,
        }))
      );
      if (error) {
        return {
          ok: false,
          error: { code: "DATABASE_ERROR", message: error.message },
        };
      }
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "roles",
      action: "role_permissions_updated",
      entityType: "role",
      entityId: role.id,
      severity: "warning",
      afterData: { permission_count: parsed.data.permissionIds.length },
    });

    revalidatePath("/settings/roles");
    return { ok: true, data: { roleId: role.id } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateBusinessSettingsAction(
  input: UpdateBusinessSettingsInput
): Promise<ActionResult<{ updated: true }>> {
  try {
    const ctx = await requirePermission("settings.manage");
    const parsed = updateBusinessSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Please review the business settings fields.",
          details: parsed.error.flatten().fieldErrors,
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const [bizRes, setRes] = await Promise.all([
      supabase
        .from("businesses")
        .update({
          name: parsed.data.name,
          legal_name: parsed.data.legalName,
          gstin: parsed.data.gstin || null,
          fssai_number: parsed.data.fssaiNumber || null,
          state_code: parsed.data.stateCode,
        })
        .eq("id", ctx.businessId),
      supabase
        .from("business_settings")
        .update({
          allow_negative_stock: parsed.data.allowNegativeStock,
          default_gst_state_code: parsed.data.stateCode,
          invoice_prefix: parsed.data.invoicePrefix.toUpperCase(),
          order_prefix: parsed.data.orderPrefix.toUpperCase(),
          po_prefix: parsed.data.poPrefix.toUpperCase(),
          grn_prefix: parsed.data.grnPrefix.toUpperCase(),
          updated_by: ctx.userId,
        })
        .eq("business_id", ctx.businessId),
    ]);

    if (bizRes.error || setRes.error) {
      return {
        ok: false,
        error: {
          code: "DATABASE_ERROR",
          message: "Could not save business settings.",
        },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "settings",
      action: "business_updated",
      entityType: "business_settings",
      entityId: ctx.businessId,
      severity: "warning",
      afterData: {
        name: parsed.data.name,
        state_code: parsed.data.stateCode,
        allow_negative_stock: parsed.data.allowNegativeStock,
        invoice_prefix: parsed.data.invoicePrefix.toUpperCase(),
      },
    });

    revalidatePath("/settings/business");
    return { ok: true, data: { updated: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function updateSecurityPolicyAction(
  input: UpdateSecurityPolicyInput
): Promise<ActionResult<{ updated: true }>> {
  try {
    const ctx = await requirePermission("settings.manage");
    const parsed = updateSecurityPolicySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Enter a session timeout between 15 and 10080 minutes.",
        },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("business_settings")
      .update({
        session_timeout_minutes: parsed.data.sessionTimeoutMinutes,
        require_mfa_for_admins: parsed.data.requireMfaForAdmins,
        updated_by: ctx.userId,
      })
      .eq("business_id", ctx.businessId);

    if (error) {
      return {
        ok: false,
        error: { code: "DATABASE_ERROR", message: "Could not save security policy." },
      };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "security",
      action: "policy_updated",
      entityType: "business_settings",
      entityId: ctx.businessId,
      severity: "critical",
      afterData: {
        session_timeout_minutes: parsed.data.sessionTimeoutMinutes,
        require_mfa_for_admins: parsed.data.requireMfaForAdmins,
      },
    });

    revalidatePath("/settings/security");
    return { ok: true, data: { updated: true } };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}

export async function toggleFeatureFlagAction(
  input: ToggleFeatureFlagInput
): Promise<ActionResult<{ flagKey: string; isEnabled: boolean }>> {
  try {
    const ctx = await requirePermission("settings.manage");
    const parsed = toggleFeatureFlagSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid feature flag update." },
      };
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("feature_flags")
      .update({
        is_enabled: parsed.data.isEnabled,
        updated_by: ctx.userId,
      })
      .eq("business_id", ctx.businessId)
      .eq("flag_key", parsed.data.flagKey);

    if (error) {
      return { ok: false, error: { code: "DATABASE_ERROR", message: error.message } };
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "settings",
      action: "feature_flag_toggled",
      entityType: "feature_flag",
      severity: "critical",
      afterData: {
        flag_key: parsed.data.flagKey,
        is_enabled: parsed.data.isEnabled,
      },
    });

    revalidatePath("/settings");
    revalidatePath("/settings/integrations");
    return { ok: true, data: parsed.data };
  } catch (err) {
    return { ok: false, error: toSafeClientError(err) };
  }
}
