import { describe, expect, it } from "vitest";
import {
  DatabaseError,
  ValidationError,
  toSafeClientError,
} from "@/lib/errors";

describe("error handling", () => {
  it("exposes validation error messages safely", () => {
    const err = new ValidationError("Amount is required.", {
      amount: ["Required"],
    });
    const safe = toSafeClientError(err, "req-123");
    expect(safe.code).toBe("VALIDATION_ERROR");
    expect(safe.message).toBe("Amount is required.");
    expect(safe.requestId).toBe("req-123");
    expect(safe.details).toEqual({ amount: ["Required"] });
  });

  it("hides internal database error messages from clients", () => {
    const err = new DatabaseError("SQL syntax error near secret_table");
    const safe = toSafeClientError(err, "req-456");
    expect(safe.code).toBe("DATABASE_ERROR");
    expect(safe.message).not.toContain("secret_table");
    expect(safe.requestId).toBe("req-456");
  });

  it("sanitizes unknown runtime errors", () => {
    const safe = toSafeClientError(new Error("boom internal stack"));
    expect(safe.code).toBe("INTERNAL_ERROR");
    expect(safe.message).not.toContain("boom");
  });
});
