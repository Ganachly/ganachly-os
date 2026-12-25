import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const requirePermissionMock = vi.fn();
const userHasPermissionMock = vi.fn();
vi.mock("@/lib/auth/session", () => ({
  requirePermission: (...args: unknown[]) => requirePermissionMock(...args),
  userHasPermission: (...args: unknown[]) => userHasPermissionMock(...args),
}));

vi.mock("@/modules/reports", () => ({
  resolveReportDateRange: () => ({
    from: "2026-12-01",
    to: "2026-12-25",
    label: "2026-12-01 to 2026-12-25",
  }),
  getSalesReport: vi.fn().mockResolvedValue({
    daily: [{ date: "2026-12-20", orders: 2, revenue: "1500.00" }],
  }),
  getProductsReport: vi.fn(),
  getInventoryReport: vi.fn(),
  getProductionReport: vi.fn(),
  getFinanceReport: vi.fn(),
  getCustomersReport: vi.fn(),
  getEventsReport: vi.fn(),
}));

import { GET } from "../route";
import { UnauthorizedError } from "@/lib/errors";

describe("GET /api/v1/exports/reports", () => {
  it("returns 401 when unauthenticated", async () => {
    requirePermissionMock.mockRejectedValueOnce(new UnauthorizedError("Sign in required"));
    const res = await GET(new Request("http://localhost/api/v1/exports/reports?report=sales"));
    expect(res.status).toBe(401);
  });

  it("returns 403 when user lacks domain permission for finance report", async () => {
    requirePermissionMock.mockResolvedValueOnce({ businessId: "b-1", permissions: ["reports.export"] });
    userHasPermissionMock.mockReturnValueOnce(false);
    const res = await GET(new Request("http://localhost/api/v1/exports/reports?report=finance"));
    expect(res.status).toBe(403);
  });

  it("returns UTF-8 BOM Excel CSV when format=excel", async () => {
    requirePermissionMock.mockResolvedValueOnce({ businessId: "b-1", permissions: ["reports.export", "orders.view"] });
    userHasPermissionMock.mockReturnValueOnce(true);
    const res = await GET(new Request("http://localhost/api/v1/exports/reports?report=sales&format=excel"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv");
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder("utf-8", { ignoreBOM: true }).decode(bytes)).toContain(
      "Date,Orders,Revenue (INR)"
    );
  });
});
