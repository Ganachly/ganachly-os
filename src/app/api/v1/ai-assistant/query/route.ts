import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { getServerEnv, isGeminiConfigured } from "@/lib/env";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AppError, toSafeClientError } from "@/lib/errors";
import {
  aiQuerySchema,
  buildAuthorizedBusinessContext,
  callGeminiReadOnlyAssistant,
} from "@/modules/ai-assistant";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  const startedAt = Date.now();

  try {
    const ctx = await requirePermission("ai_assistant.query");
    const rl = checkRateLimit(`ai:${ctx.userId}`, {
      limit: 20,
      windowMs: 5 * 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many AI queries. Please retry shortly.",
            requestId,
          },
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.retryAfterSeconds),
            "x-request-id": requestId,
          },
        }
      );
    }
    const body = await request.json().catch(() => null);
    const parsed = aiQuerySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: parsed.error.issues[0]?.message ?? "Invalid question payload.",
            requestId,
          },
        },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const env = getServerEnv();
    const businessContext = await buildAuthorizedBusinessContext(ctx, {
      preset: parsed.data.range,
      from: parsed.data.from,
      to: parsed.data.to,
    });

    const supabase = await createServerSupabaseClient();

    if (!isGeminiConfigured()) {
      const latencyMs = Date.now() - startedAt;
      await supabase.from("ai_query_logs").insert({
        business_id: ctx.businessId,
        user_id: ctx.userId,
        prompt: parsed.data.prompt,
        model_used: env.GEMINI_MODEL,
        date_range_label: businessContext.dateRangeLabel,
        data_domains: businessContext.permittedDomains,
        status: "unconfigured",
        latency_ms: latencyMs,
      });

      return NextResponse.json(
        {
          status: "unconfigured",
          message:
            "GEMINI_API_KEY is not configured on the server yet. Below is the exact permission-scoped business context ready for Gemini once you add the key to .env.local.",
          modelUsed: env.GEMINI_MODEL,
          dateRangeLabel: businessContext.dateRangeLabel,
          permittedDomains: businessContext.permittedDomains,
          restrictedDomains: businessContext.restrictedDomains,
          summarySnapshot: businessContext,
          latencyMs,
          requestId,
        },
        { status: 200, headers: { "Cache-Control": "no-store", "x-request-id": requestId } }
      );
    }

    const aiRes = await callGeminiReadOnlyAssistant({
      prompt: parsed.data.prompt,
      context: businessContext,
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL,
    });

    const latencyMs = Date.now() - startedAt;
    await supabase.from("ai_query_logs").insert({
      business_id: ctx.businessId,
      user_id: ctx.userId,
      prompt: parsed.data.prompt,
      model_used: env.GEMINI_MODEL,
      date_range_label: businessContext.dateRangeLabel,
      data_domains: businessContext.permittedDomains,
      status: aiRes.ok ? "answered" : "error",
      latency_ms: latencyMs,
    });

    if (!aiRes.ok) {
      return NextResponse.json(
        {
          status: "error",
          message: aiRes.error,
          modelUsed: env.GEMINI_MODEL,
          dateRangeLabel: businessContext.dateRangeLabel,
          permittedDomains: businessContext.permittedDomains,
          restrictedDomains: businessContext.restrictedDomains,
          latencyMs,
          requestId,
        },
        { status: 200, headers: { "Cache-Control": "no-store", "x-request-id": requestId } }
      );
    }

    return NextResponse.json(
      {
        status: "answered",
        answer: aiRes.answer,
        modelUsed: env.GEMINI_MODEL,
        dateRangeLabel: businessContext.dateRangeLabel,
        permittedDomains: businessContext.permittedDomains,
        restrictedDomains: businessContext.restrictedDomains,
        latencyMs,
        requestId,
      },
      { status: 200, headers: { "Cache-Control": "no-store", "x-request-id": requestId } }
    );
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}
