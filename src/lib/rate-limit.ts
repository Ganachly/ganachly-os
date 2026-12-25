/**
 * Lightweight fixed-window in-memory rate limiter for sensitive API routes.
 * Note: For multi-instance / serverless horizontal scale, back this with
 * Upstash Redis or Vercel WAF rate limiting rules in production.
 */

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 2000;
const store = new Map<string, RateLimitBucket>();

function pruneExpired(now: number): void {
  if (store.size <= MAX_BUCKETS) return;
  for (const [k, v] of store.entries()) {
    if (v.resetAt <= now) {
      store.delete(k);
    }
  }
  if (store.size > MAX_BUCKETS) {
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  opts: { limit: number; windowMs: number }
): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + opts.windowMs });
    return {
      allowed: true,
      remaining: Math.max(opts.limit - 1, 0),
      retryAfterSeconds: Math.ceil(opts.windowMs / 1000),
    };
  }

  if (existing.count >= opts.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(Math.ceil((existing.resetAt - now) / 1000), 1),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(opts.limit - existing.count, 0),
    retryAfterSeconds: Math.max(Math.ceil((existing.resetAt - now) / 1000), 1),
  };
}

export function resetRateLimitStore(): void {
  store.clear();
}
