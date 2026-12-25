import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const requirePermissionMock = vi.fn();
vi.mock("@/lib/auth/session", () => ({
  requirePermission: (...args: unknown[]) => requirePermissionMock(...args),
}));

const isGeminiConfiguredMock = vi.fn();
vi.mock("@/lib/env", () => ({
  getServerEnv: () => ({ GEMINI_API_KEY: "", GEMINI_MODEL: "gemini-2.5-flash" }),
  isGeminiConfigured: () => isGeminiConfiguredMock(),
}));

const insertMock = vi.fn().mockResolvedValue({ error: null });
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({
    from: () => ({ insert: insertMock }),
  }),
}));

vi.mock("@/modules/ai-assistant", async () => {
  const actual = await vi.importActual<typeof import("@/modules/ai-assistant")>(
    "@/modules/ai-assistant"
  );
  return {
    ...actual,
    buildAuthorizedBusinessContext: vi.fn().mockResolvedValue({
      businessName: "Ganachly",
      currency: "INR",
      timezone: "Asia/Kolkata",
      dateRangeLabel: "This Month",
      from: "2026-12-01",
      to: "2026-12-25",
      permittedDomains: ["sales"],
      restrictedDomains: ["payroll"],
      dataNotes: [],
    }),
    callGeminiReadOnlyAssistant: vi.fn(),
  };
});

import { POST } from "../query/route";
import { UnauthorizedError, ForbiddenError } from "@/lib/errors";

describe("POST /api/v1/ai-assistant/query", () => {
  it("returns 401 when unauthenticated", async () => {
    requirePermissionMock.mockRejectedValueOnce(new UnauthorizedError("Sign in required"));
    const res = await POST(
      new Request("http://localhost/api/v1/ai-assistant/query", {
        method: "POST",
        body: JSON.stringify({ prompt: "Sales this month?" }),
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns 403 when missing ai_assistant.query permission", async () => {
    requirePermissionMock.mockRejectedValueOnce(new ForbiddenError("Forbidden"));
    const res = await POST(
      new Request("http://localhost/api/v1/ai-assistant/query", {
        method: "POST",
        body: JSON.stringify({ prompt: "Sales this month?" }),
      })
    );
    expect(res.status).toBe(403);
  });

  it("returns graceful unconfigured status when GEMINI_API_KEY is unset", async () => {
    requirePermissionMock.mockResolvedValueOnce({
      userId: "u-1",
      businessId: "b-1",
      permissions: ["ai_assistant.query"],
    });
    isGeminiConfiguredMock.mockReturnValueOnce(false);
    const res = await POST(
      new Request("http://localhost/api/v1/ai-assistant/query", {
        method: "POST",
        body: JSON.stringify({ prompt: "What were my sales this month?", range: "this_month" }),
      })
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as { status: string; permittedDomains: string[] };
    expect(json.status).toBe("unconfigured");
    expect(json.permittedDomains).toEqual(["sales"]);
  });
});
