import { describe, expect, it, vi, beforeEach } from "vitest";
import { UnauthorizedError } from "@/lib/errors";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({
  requireApiAuth: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(),
}));

import { requireApiAuth } from "@/lib/auth/session";
import { GET } from "@/app/api/v1/search/route";

describe("GET /api/v1/search", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(requireApiAuth).mockRejectedValueOnce(new UnauthorizedError());
    const res = await GET(new Request("http://localhost:3000/api/v1/search?q=gst"));
    expect(res.status).toBe(401);
  });

  it("filters out unauthorised modules for kitchen_staff", async () => {
    vi.mocked(requireApiAuth).mockResolvedValueOnce({
      userId: "u-kitchen",
      email: "baker@ganachly.in",
      fullName: "Baker",
      businessId: "b1",
      businessName: "Ganachly",
      defaultLocationId: null,
      isActive: true,
      isOwner: false,
      roleCodes: ["kitchen_staff"],
      roleNames: ["Kitchen Staff"],
      permissions: ["recipes.view", "production.view"],
    });

    const res = await GET(new Request("http://localhost:3000/api/v1/search?q=gstr"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { results: { href: string }[] };
    expect(body.results).toEqual([]);
  });

  it("returns GST routes when user has gst.view", async () => {
    vi.mocked(requireApiAuth).mockResolvedValueOnce({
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
      permissions: ["gst.view"],
    });

    const res = await GET(new Request("http://localhost:3000/api/v1/search?q=gstr"));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { results: { href: string }[] };
    expect(body.results.some((r) => r.href === "/gst/gstr1")).toBe(true);
  });
});
