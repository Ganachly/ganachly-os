import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({
  requirePermission: vi.fn(),
}));

import { requirePermission } from "@/lib/auth/session";
import { GET } from "@/app/api/v1/exports/customers/route";

describe("GET /api/v1/exports/customers", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(requirePermission).mockRejectedValueOnce(new UnauthorizedError());
    const res = await GET(new Request("http://localhost:3000/api/v1/exports/customers"));
    expect(res.status).toBe(401);
  });

  it("returns 403 without customers.export permission", async () => {
    vi.mocked(requirePermission).mockRejectedValueOnce(new ForbiddenError());
    const res = await GET(new Request("http://localhost:3000/api/v1/exports/customers"));
    expect(res.status).toBe(403);
  });
});
