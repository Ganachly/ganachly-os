import { NextResponse } from "next/server";
import { z } from "zod";
import { NAV_ITEMS, searchNavigation } from "@/config/navigation";
import { requireApiAuth } from "@/lib/auth/session";
import { toSafeClientError, AppError } from "@/lib/errors";

const querySchema = z.object({
  q: z.string().max(120).optional().default(""),
});

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requireApiAuth();
    const url = new URL(request.url);
    const parsed = querySchema.safeParse({
      q: url.searchParams.get("q") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Search query must be 120 characters or fewer.",
            requestId,
          },
        },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const allowedTitles = new Set(
      NAV_ITEMS.filter(
        (item) =>
          item.id === "dashboard" || ctx.permissions.includes(item.permission)
      ).map((item) => item.title)
    );

    const results = searchNavigation(parsed.data.q, 40)
      .filter((entry) => allowedTitles.has(entry.module))
      .slice(0, 15);

    return NextResponse.json(
      {
        query: parsed.data.q,
        results,
        scope: "navigation",
        requestId,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "x-request-id": requestId,
        },
      }
    );
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}
