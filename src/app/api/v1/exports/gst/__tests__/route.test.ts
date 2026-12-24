import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const requirePermissionMock = vi.fn();
vi.mock("@/lib/auth/session", () => ({
  requirePermission: (...args: unknown[]) => requirePermissionMock(...args),
}));

vi.mock("@/modules/gst", () => ({
  getGstSalesRegister: vi.fn().mockResolvedValue([
    {
      id: "1",
      invoiceNumber: "GAN-2627-00001",
      invoiceDate: "2026-12-20",
      customerName: "=EvilCorp",
      placeOfSupplyStateCode: "06",
      taxableAmount: "100.00",
      cgstAmount: "9.00",
      sgstAmount: "9.00",
      igstAmount: "0.00",
      totalTax: "18.00",
      totalAmount: "118.00",
    },
  ]),
  getGstPurchaseRegister: vi.fn().mockResolvedValue([]),
  buildGstCsv: (headers: string[], rows: unknown[][]) =>
    [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n"),
}));

import { GET } from "../route";
import { UnauthorizedError, ForbiddenError } from "@/lib/errors";

describe("GET /api/v1/exports/gst", () => {
  it("returns 401 when unauthenticated", async () => {
    requirePermissionMock.mockRejectedValueOnce(new UnauthorizedError("Sign in required"));
    const res = await GET(new Request("http://localhost/api/v1/exports/gst?type=sales"));
    expect(res.status).toBe(401);
  });

  it("returns 403 when missing gst.export permission", async () => {
    requirePermissionMock.mockRejectedValueOnce(new ForbiddenError("Forbidden"));
    const res = await GET(new Request("http://localhost/api/v1/exports/gst?type=sales"));
    expect(res.status).toBe(403);
  });

  it("returns CSV download when authorized", async () => {
    requirePermissionMock.mockResolvedValueOnce({ businessId: "biz-1" });
    const res = await GET(new Request("http://localhost/api/v1/exports/gst?type=sales"));
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv");
    expect(res.headers.get("Content-Disposition")).toContain("ganachly-gst-sales-register.csv");
  });
});
