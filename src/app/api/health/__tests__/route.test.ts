import { describe, expect, it, vi, afterEach } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns ok with unconfigured database when Supabase env vars are absent", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");

    const req = new Request("http://localhost:3000/api/health", {
      headers: { "x-request-id": "test-health-1" },
    });
    const res = await GET(req);
    const body = (await res.json()) as {
      status: string;
      requestId: string;
      checks: { database: { status: string } };
      environment: {
        supabaseConfigured: boolean;
        geminiConfigured: boolean;
      };
    };

    expect(res.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.requestId).toBe("test-health-1");
    expect(body.checks.database.status).toBe("unconfigured");
    expect(body.environment.supabaseConfigured).toBe(false);
    expect(body.environment.geminiConfigured).toBe(false);
  });
});
