import { describe, expect, it } from "vitest";
import {
  canMutateUserStatus,
  evaluatePermission,
  isPublicPath,
  resolveEffectivePermissions,
  sanitizeRedirectPath,
} from "@/lib/auth/rbac";

describe("RBAC permission evaluation", () => {
  it("denies everything for inactive users even with owner role", () => {
    expect(
      evaluatePermission(
        {
          isActive: false,
          roleCodes: ["owner"],
          rolePermissions: ["finance.view"],
          userAllow: ["audit_logs.view"],
        },
        "finance.view"
      )
    ).toBe(false);
  });

  it("grants owner full access unless explicitly denied", () => {
    const owner = {
      isActive: true,
      roleCodes: ["owner"],
      rolePermissions: [],
      userDeny: ["dangerous.action"],
    };
    expect(evaluatePermission(owner, "finance.reports")).toBe(true);
    expect(evaluatePermission(owner, "audit_logs.view")).toBe(true);
    expect(evaluatePermission(owner, "dangerous.action")).toBe(false);
  });

  it("ensures explicit DENY overrides role grants and explicit ALLOW", () => {
    const subject = {
      isActive: true,
      roleCodes: ["accountant"],
      rolePermissions: ["finance.view", "gst.view"],
      userAllow: ["finance.post_journal"],
      userDeny: ["gst.view", "finance.post_journal"],
    };
    expect(evaluatePermission(subject, "finance.view")).toBe(true);
    expect(evaluatePermission(subject, "gst.view")).toBe(false);
    expect(evaluatePermission(subject, "finance.post_journal")).toBe(false);
  });

  it("enforces separation for kitchen_staff and sales_pos_staff", () => {
    const kitchen = {
      isActive: true,
      roleCodes: ["kitchen_staff"],
      rolePermissions: ["recipes.view", "production.view", "production.execute"],
    };
    expect(evaluatePermission(kitchen, "production.execute")).toBe(true);
    expect(evaluatePermission(kitchen, "finance.reports")).toBe(false);
    expect(evaluatePermission(kitchen, "audit_logs.view")).toBe(false);

    const pos = {
      isActive: true,
      roleCodes: ["sales_pos_staff"],
      rolePermissions: ["pos.view", "pos.sell", "orders.create"],
    };
    expect(evaluatePermission(pos, "pos.sell")).toBe(true);
    expect(evaluatePermission(pos, "finance.post_journal")).toBe(false);
    expect(evaluatePermission(pos, "users.manage")).toBe(false);
  });

  it("computes effective permissions cleanly", () => {
    const effective = resolveEffectivePermissions(
      {
        isActive: true,
        roleCodes: ["custom"],
        rolePermissions: ["a", "b"],
        userAllow: ["c"],
        userDeny: ["b"],
      },
      ["a", "b", "c", "d"]
    );
    expect(effective.sort()).toEqual(["a", "c"]);
  });
});

describe("user status & owner lockout guards", () => {
  it("prevents self-deactivation", () => {
    const res = canMutateUserStatus({
      actorUserId: "u1",
      targetUserId: "u1",
      targetIsOwner: false,
      activeOwnerCount: 2,
      nextIsActive: false,
    });
    expect(res.allowed).toBe(false);
  });

  it("prevents deactivating the last active Owner", () => {
    const res = canMutateUserStatus({
      actorUserId: "u2",
      targetUserId: "u1",
      targetIsOwner: true,
      activeOwnerCount: 1,
      nextIsActive: false,
    });
    expect(res.allowed).toBe(false);
  });

  it("allows deactivating an Owner when another active Owner exists", () => {
    const res = canMutateUserStatus({
      actorUserId: "u2",
      targetUserId: "u1",
      targetIsOwner: true,
      activeOwnerCount: 2,
      nextIsActive: false,
    });
    expect(res.allowed).toBe(true);
  });
});

describe("redirect sanitization & public paths", () => {
  it("blocks open redirects", () => {
    expect(sanitizeRedirectPath("https://evil.com")).toBe("/dashboard");
    expect(sanitizeRedirectPath("//evil.com/path")).toBe("/dashboard");
    expect(sanitizeRedirectPath("\\evil")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/login")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/orders/new")).toBe("/orders/new");
  });

  it("classifies public auth & health routes accurately", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/forgot-password")).toBe(true);
    expect(isPublicPath("/auth/callback")).toBe(true);
    expect(isPublicPath("/api/health")).toBe(true);
    expect(isPublicPath("/dashboard")).toBe(false);
    expect(isPublicPath("/api/v1/search")).toBe(false);
  });
});
