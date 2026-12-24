import { afterEach, describe, expect, it, vi } from "vitest";
import { getAdminKeyStatus, isAdminKeyConfigured } from "@/lib/env";

describe("getAdminKeyStatus", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reports missing when empty", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(getAdminKeyStatus()).toBe("missing");
    expect(isAdminKeyConfigured()).toBe(false);
  });

  it("detects publishable key accidentally pasted as service role key", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_publishable_example_not_secret");
    expect(getAdminKeyStatus()).toBe("invalid_publishable_key");
    expect(isAdminKeyConfigured()).toBe(false);
  });

  it("accepts secret key format", () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_example_placeholder");
    expect(getAdminKeyStatus()).toBe("valid");
    expect(isAdminKeyConfigured()).toBe(true);
  });
});
