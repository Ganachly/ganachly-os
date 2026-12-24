import { NextResponse } from "next/server";
import { z } from "zod";
import { searchNavigation } from "@/config/navigation";

const querySchema = z.object({
  q: z.string().max(120).optional().default(""),
});

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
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

  // Phase 1 searches navigation routes; Phases 2-7 add permission-filtered
  // database record providers (orders, customers, products, inventory, etc.).
  const results = searchNavigation(parsed.data.q, 15);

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
}
