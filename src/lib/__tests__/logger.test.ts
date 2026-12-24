import { describe, expect, it } from "vitest";
import { redactSensitiveData } from "@/lib/logger";

describe("logger redaction", () => {
  it("recursively redacts passwords, tokens, API keys, and secrets", () => {
    const sanitized = redactSensitiveData({
      user: "owner@ganachly.in",
      password: "super-secret-password",
      nested: {
        service_role_key: "sb_secret_xyz",
        authorization: "Bearer abc",
        safeField: "ok",
      },
    }) as Record<string, unknown>;

    expect(sanitized.user).toBe("owner@ganachly.in");
    expect(sanitized.password).toBe("[REDACTED]");
    const nested = sanitized.nested as Record<string, unknown>;
    expect(nested.service_role_key).toBe("[REDACTED]");
    expect(nested.authorization).toBe("[REDACTED]");
    expect(nested.safeField).toBe("ok");
  });
});
