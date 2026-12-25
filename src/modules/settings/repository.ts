import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  BusinessSettingsData,
  FeatureFlagRow,
  InvitationRow,
  PermissionCatalogRow,
  RoleSummaryRow,
  StaffMemberRow,
} from "./types";

export async function listStaffAndInvitations(businessId: string): Promise<{
  staff: StaffMemberRow[];
  invitations: InvitationRow[];
  roles: { id: string; code: string; name: string }[];
  locations: { id: string; code: string; name: string }[];
}> {
  const supabase = await createServerSupabaseClient();

  const [profilesRes, userRolesRes, rolesRes, invitationsRes, locationsRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, phone, is_active, last_login_at, created_at")
        .eq("business_id", businessId)
        .order("created_at", { ascending: true }),
      supabase
        .from("user_roles")
        .select("user_id, role_id, roles(id, code, name)")
        .eq("business_id", businessId),
      supabase
        .from("roles")
        .select("id, code, name")
        .eq("business_id", businessId)
        .eq("is_active", true)
        .order("is_system", { ascending: false })
        .order("name", { ascending: true }),
      supabase
        .from("invitations")
        .select("id, email, full_name, status, role_id, expires_at, created_at, roles(name)")
        .eq("business_id", businessId)
        .order("created_at", { ascending: false }),
      supabase
        .from("locations")
        .select("id, code, name")
        .eq("business_id", businessId)
        .eq("is_active", true)
        .order("is_default", { ascending: false }),
    ]);

  const roleMap = new Map<string, { id: string; code: string; name: string }[]>();
  for (const ur of userRolesRes.data ?? []) {
    const role = ur.roles as { id: string; code: string; name: string } | null;
    if (!role) continue;
    const list = roleMap.get(ur.user_id) ?? [];
    list.push(role);
    roleMap.set(ur.user_id, list);
  }

  const staff: StaffMemberRow[] = (profilesRes.data ?? []).map((p) => ({
    id: p.id,
    email: p.email,
    fullName: p.full_name,
    phone: p.phone,
    isActive: p.is_active,
    lastLoginAt: p.last_login_at,
    createdAt: p.created_at,
    roles: roleMap.get(p.id) ?? [],
  }));

  const invitations: InvitationRow[] = (invitationsRes.data ?? []).map((i) => ({
    id: i.id,
    email: i.email,
    fullName: i.full_name,
    status: i.status,
    roleId: i.role_id,
    roleName: (i.roles as { name: string } | null)?.name ?? "Unknown Role",
    expiresAt: i.expires_at,
    createdAt: i.created_at,
  }));

  return {
    staff,
    invitations,
    roles: rolesRes.data ?? [],
    locations: locationsRes.data ?? [],
  };
}

export async function listRolesAndPermissions(businessId: string): Promise<{
  roles: RoleSummaryRow[];
  permissions: PermissionCatalogRow[];
}> {
  const supabase = await createServerSupabaseClient();

  const [rolesRes, rpRes, permsRes] = await Promise.all([
    supabase
      .from("roles")
      .select("id, code, name, description, is_system, is_active")
      .eq("business_id", businessId)
      .order("is_system", { ascending: false })
      .order("name", { ascending: true }),
    supabase
      .from("role_permissions")
      .select("role_id, permission_id")
      .eq("business_id", businessId),
    supabase
      .from("permissions")
      .select("id, code, module, action, description, is_sensitive")
      .order("module", { ascending: true })
      .order("code", { ascending: true }),
  ]);

  const rpMap = new Map<string, string[]>();
  for (const row of rpRes.data ?? []) {
    const arr = rpMap.get(row.role_id) ?? [];
    arr.push(row.permission_id);
    rpMap.set(row.role_id, arr);
  }

  return {
    roles: (rolesRes.data ?? []).map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      description: r.description,
      isSystem: r.is_system,
      isActive: r.is_active,
      permissionIds: rpMap.get(r.id) ?? [],
    })),
    permissions: (permsRes.data ?? []).map((p) => ({
      id: p.id,
      code: p.code,
      module: p.module,
      action: p.action,
      description: p.description,
      isSensitive: p.is_sensitive,
    })),
  };
}

export async function getBusinessSettingsData(
  businessId: string
): Promise<BusinessSettingsData | null> {
  const supabase = await createServerSupabaseClient();

  const [bizRes, settingsRes] = await Promise.all([
    supabase
      .from("businesses")
      .select(
        "id, name, legal_name, business_structure, gstin, fssai_number, city, state, state_code, currency, timezone"
      )
      .eq("id", businessId)
      .maybeSingle(),
    supabase
      .from("business_settings")
      .select(
        "allow_negative_stock, default_gst_state_code, invoice_prefix, order_prefix, po_prefix, grn_prefix, session_timeout_minutes, require_mfa_for_admins"
      )
      .eq("business_id", businessId)
      .maybeSingle(),
  ]);

  if (!bizRes.data || !settingsRes.data) return null;

  return {
    businessId: bizRes.data.id,
    name: bizRes.data.name,
    legalName: bizRes.data.legal_name,
    businessStructure: bizRes.data.business_structure,
    gstin: bizRes.data.gstin ?? "",
    fssaiNumber: bizRes.data.fssai_number ?? "",
    city: bizRes.data.city,
    state: bizRes.data.state,
    stateCode: settingsRes.data.default_gst_state_code,
    currency: bizRes.data.currency,
    timezone: bizRes.data.timezone,
    allowNegativeStock: settingsRes.data.allow_negative_stock,
    invoicePrefix: settingsRes.data.invoice_prefix,
    orderPrefix: settingsRes.data.order_prefix,
    poPrefix: settingsRes.data.po_prefix,
    grnPrefix: settingsRes.data.grn_prefix,
    sessionTimeoutMinutes: settingsRes.data.session_timeout_minutes,
    requireMfaForAdmins: settingsRes.data.require_mfa_for_admins,
  };
}

export async function getSettingsOverviewCounts(businessId: string): Promise<{
  activeUsers: number;
  pendingInvites: number;
  rolesCount: number;
  enabledFlags: number;
  totalFlags: number;
}> {
  const supabase = await createServerSupabaseClient();
  const [usersRes, invitesRes, rolesRes, flagsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId)
      .eq("is_active", true),
    supabase
      .from("invitations")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId)
      .eq("status", "pending"),
    supabase
      .from("roles")
      .select("id", { count: "exact", head: true })
      .eq("business_id", businessId)
      .eq("is_active", true),
    supabase
      .from("feature_flags")
      .select("is_enabled")
      .eq("business_id", businessId),
  ]);

  const flags = flagsRes.data ?? [];
  return {
    activeUsers: usersRes.count ?? 0,
    pendingInvites: invitesRes.count ?? 0,
    rolesCount: rolesRes.count ?? 0,
    enabledFlags: flags.filter((f) => f.is_enabled).length,
    totalFlags: flags.length,
  };
}

export async function listFeatureFlags(
  businessId: string
): Promise<FeatureFlagRow[]> {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("feature_flags")
    .select("id, flag_key, is_enabled, description, updated_at")
    .eq("business_id", businessId)
    .order("flag_key", { ascending: true });

  return (data ?? []).map((f) => ({
    id: f.id,
    flagKey: f.flag_key,
    isEnabled: f.is_enabled,
    description: f.description,
    updatedAt: f.updated_at,
  }));
}
