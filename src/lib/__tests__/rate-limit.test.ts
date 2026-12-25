import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, resetRateLimitStore } from "../rate-limit";

describe("checkRateLimit", () => {
  afterEach(() => {
    resetRateLimitStore();
    vi.useRealTimers();
  });

  it("allows requests up to the limit and blocks limit+1", () => {
    const first = checkRateLimit("u1", { limit: 2, windowMs: 60_000 });
    const second = checkRateLimit("u1", { limit: 2, windowMs: 60_000 });
    const third = checkRateLimit("u1", { limit: 2, windowMs: 60_000 });

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(third.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("isolates buckets per key", () => {
    checkRateLimit("user-a", { limit: 1, windowMs: 60_000 });
    const blockedA = checkRateLimit("user-a", { limit: 1, windowMs: 60_000 });
    const allowedB = checkRateLimit("user-b", { limit: 1, windowMs: 60_000 });

    expect(blockedA.allowed).toBe(false);
    expect(allowedB.allowed).toBe(true);
  });

  it("resets after the window expires", () => {
    vi.useFakeTimers();
    checkRateLimit("user-reset", { limit: 1, windowMs: 10_000 });
    expect(checkRateLimit("user-reset", { limit: 1, windowMs: 10_000 }).allowed).toBe(false);

    vi.advanceTimersByTime(10_001);
    expect(checkRateLimit("user-reset", { limit: 1, windowMs: 10_000 }).allowed).toBe(true);
  });
});
