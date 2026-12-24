import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({
  requirePermission: vi.fn(),
}));

import { requirePermission } from "@/lib/auth/session";
import { POST } from "@/app/api/v1/admin/users/route";

describe("POST /api/v1/admin/users", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(requirePermission).mockRejectedValueOnce(new UnauthorizedError());
    const res = await POST(
      new Request("http://localhost:3000/api/v1/admin/users", {
        method: "POST",
        body: JSON.stringify({}),
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns 403 when lacking users.manage", async () => {
    vi.mocked(requirePermission).mockRejectedValueOnce(new ForbiddenError());
    const res = await POST(
      new Request("http://localhost:3000/api/v1/admin/users", {
        method: "POST",
        body: JSON.stringify({}),
      })
    );
    expect(res.status).toBe(403);
  });

  it("returns 400 on invalid payload even for authorized owner", async () => {
    vi.mocked(requirePermission).mockResolvedValueOnce({
      userId: "u-owner",
      email: "owner@ganachly.in",
      fullName: "Owner",
      businessId: "b1",
      businessName: "Ganachly",
      defaultLocationId: null,
      isActive: true,
      isOwner: true,
      roleCodes: ["owner"],
      roleNames: ["Owner / Super Admin"],
      permissions: ["users.manage"],
    });
    const res = await POST(
      new Request("http://localhost:3000/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "not-an-email" }),
      })
    );
    expect(res.status).toBe(400);
  });
});
