export interface PermissionEvaluationInput {
  isActive: boolean;
  roleCodes: readonly string[];
  rolePermissions: readonly string[];
  userAllow?: readonly string[];
  userDeny?: readonly string[];
}

/**
 * Pure RBAC evaluator mirroring private.has_permission() in PostgreSQL:
 * 1. Inactive users are denied everything.
 * 2. Explicit user DENY overrides all roles and explicit ALLOW grants.
 * 3. Active Owner role grants every permission (unless explicitly denied).
 * 4. Explicit user ALLOW grants the permission.
 * 5. Active assigned role permissions grant the permission.
 */
export function evaluatePermission(
  subject: PermissionEvaluationInput,
  permissionCode: string
): boolean {
  if (!subject.isActive || !permissionCode.trim()) {
    return false;
  }

  if (subject.userDeny?.includes(permissionCode)) {
    return false;
  }

  if (subject.roleCodes.includes("owner")) {
    return true;
  }

  if (subject.userAllow?.includes(permissionCode)) {
    return true;
  }

  return subject.rolePermissions.includes(permissionCode);
}

export function resolveEffectivePermissions(
  subject: PermissionEvaluationInput,
  allPermissionCodes: readonly string[]
): string[] {
  if (!subject.isActive) return [];
  if (subject.roleCodes.includes("owner")) {
    const denySet = new Set(subject.userDeny ?? []);
    return allPermissionCodes.filter((code) => !denySet.has(code));
  }

  const effective = new Set<string>(subject.rolePermissions);
  for (const allow of subject.userAllow ?? []) {
    effective.add(allow);
  }
  for (const deny of subject.userDeny ?? []) {
    effective.delete(deny);
  }
  return Array.from(effective);
}

export interface UserStatusMutationInput {
  actorUserId: string;
  targetUserId: string;
  targetIsOwner: boolean;
  activeOwnerCount: number;
  nextIsActive: boolean;
}

export function canMutateUserStatus(input: UserStatusMutationInput): {
  allowed: boolean;
  reason?: string;
} {
  if (!input.nextIsActive && input.actorUserId === input.targetUserId) {
    return {
      allowed: false,
      reason: "You cannot deactivate your own account.",
    };
  }

  if (
    !input.nextIsActive &&
    input.targetIsOwner &&
    input.activeOwnerCount <= 1
  ) {
    return {
      allowed: false,
      reason: "Cannot deactivate the last active Owner / Super Admin account.",
    };
  }

  return { allowed: true };
}

/**
 * Prevents open redirects on ?next= parameters after authentication.
 */
export function sanitizeRedirectPath(
  next: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.includes("://")
  ) {
    return fallback;
  }
  if (trimmed === "/login" || trimmed.startsWith("/login?")) {
    return fallback;
  }
  return trimmed;
}

export function isPublicPath(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password" ||
    pathname === "/auth/callback" ||
    pathname === "/api/health"
  );
}
