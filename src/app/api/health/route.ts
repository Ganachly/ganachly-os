import { NextResponse } from "next/server";
import {
  getPublicEnv,
  isAdminKeyConfigured,
  isGeminiConfigured,
  isSupabaseConfigured,
} from "@/lib/env";
import { createModuleLogger } from "@/lib/logger";

const logger = createModuleLogger("health");
const APP_START_TIME = Date.now();

export const dynamic = "force-dynamic";

interface DatabaseProbeResult {
  status: "reachable" | "unconfigured" | "unreachable";
  latencyMs?: number;
  httpStatus?: number;
}

async function probeSupabaseRest(): Promise<DatabaseProbeResult> {
  if (!isSupabaseConfigured()) {
    return { status: "unconfigured" };
  }

  const env = getPublicEnv();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const startedAt = Date.now();

  try {
    const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/`, {
      method: "GET",
      headers: {
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      },
      signal: controller.signal,
      cache: "no-store",
    });

    const latencyMs = Date.now() - startedAt;
    // 200 or 401/403 from PostgREST confirms the Supabase gateway is reachable.
    const reachable = res.status < 500;
    return {
      status: reachable ? "reachable" : "unreachable",
      latencyMs,
      httpStatus: res.status,
    };
  } catch (err) {
    logger.warn("Supabase health probe failed", {
      operation: "probeSupabaseRest",
      error: err instanceof Error ? err.message : "unknown",
    });
    return {
      status: "unreachable",
      latencyMs: Date.now() - startedAt,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  const env = getPublicEnv();
  const dbProbe = await probeSupabaseRest();

  const overallStatus =
    dbProbe.status === "unreachable" ? "degraded" : "ok";

  return NextResponse.json(
    {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      requestId,
      version: "0.1.0",
      uptimeSeconds: Math.floor((Date.now() - APP_START_TIME) / 1000),
      environment: {
        timezone: env.NEXT_PUBLIC_DEFAULT_TIMEZONE,
        currency: env.NEXT_PUBLIC_DEFAULT_CURRENCY,
        supabaseConfigured: isSupabaseConfigured(),
        adminKeyConfigured: isAdminKeyConfigured(),
        geminiConfigured: isGeminiConfigured(),
      },
      checks: {
        database: dbProbe,
      },
    },
    {
      status: overallStatus === "ok" ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
        "x-request-id": requestId,
      },
    }
  );
}
