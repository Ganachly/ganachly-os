import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({
  requirePermission: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(),
}));

import { requirePermission } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { POST } from "@/app/api/v1/pos/sync/route";

const ownerCtx = {
  userId: "u1",
  email: "owner@ganachly.in",
  fullName: "Owner",
  businessId: "b1",
  businessName: "Ganachly",
  defaultLocationId: null,
  isActive: true,
  isOwner: true,
  roleCodes: ["owner"],
  roleNames: ["Owner"],
  permissions: ["pos.sell"],
};

describe("POST /api/v1/pos/sync", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when unauthenticated", async () => {
    vi.mocked(requirePermission).mockRejectedValueOnce(new UnauthorizedError());
    const res = await POST(new Request("http://localhost:3000/api/v1/pos/sync", { method: "POST", body: "{}" }));
    expect(res.status).toBe(401);
  });

  it("returns 403 when lacking pos.sell", async () => {
    vi.mocked(requirePermission).mockRejectedValueOnce(new ForbiddenError());
    const res = await POST(new Request("http://localhost:3000/api/v1/pos/sync", { method: "POST", body: "{}" }));
    expect(res.status).toBe(403);
  });

  it("returns 400 on invalid sale payload", async () => {
    vi.mocked(requirePermission).mockResolvedValueOnce(ownerCtx);
    const res = await POST(
      new Request("http://localhost:3000/api/v1/pos/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [], payments: [] }),
      })
    );
    expect(res.status).toBe(400);
  });

  it("returns 200 idempotently when rpc_complete_pos_sale succeeds", async () => {
    vi.mocked(requirePermission).mockResolvedValueOnce(ownerCtx);
    const rpc = vi.fn().mockResolvedValueOnce({
      data: {
        duplicate: true,
        order_id: "ord-1",
        order_number: "ORD-2627-00001",
        invoice_number: "GAN-2627-00001",
        total_amount: 300,
      },
      error: null,
    });
    vi.mocked(createServerSupabaseClient).mockResolvedValueOnce({ rpc } as never);

    const res = await POST(
      new Request("http://localhost:3000/api/v1/pos/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          items: [{ productId: "22222222-2222-4222-8222-222222222222", quantity: 2 }],
          payments: [{ paymentMethod: "upi", amount: 300 }],
        }),
      })
    );

    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok: boolean; data: { duplicate: boolean } };
    expect(json.ok).toBe(true);
    expect(json.data.duplicate).toBe(true);
  });
});
