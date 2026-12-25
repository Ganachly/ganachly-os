import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AppError, toSafeClientError } from "@/lib/errors";
import { posSaleSchema } from "@/modules/pos";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  try {
    const ctx = await requirePermission("pos.sell");
    const rl = checkRateLimit(`pos_sync:${ctx.userId}`, {
      limit: 60,
      windowMs: 60_000,
    });
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Too many POS sync requests. Please retry shortly.",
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
    const raw = await request.json().catch(() => null);
    const parsed = posSaleSchema.safeParse(raw);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid POS sale payload.",
            details: parsed.error.flatten().fieldErrors,
            requestId,
          },
        },
        { status: 400, headers: { "x-request-id": requestId } }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("rpc_complete_pos_sale", {
      p_payload: {
        idempotency_key: parsed.data.idempotencyKey,
        customer_id: parsed.data.customerId ?? null,
        customer_name: parsed.data.customerName,
        pos_shift_id: parsed.data.posShiftId ?? null,
        discount_amount: Number(parsed.data.discountAmount || 0),
        items: parsed.data.items.map((it) => ({
          product_id: it.productId,
          quantity: it.quantity,
          unit_price: it.unitPrice ?? null,
          discount_amount: Number(it.discountAmount || 0),
        })),
        payments: parsed.data.payments.map((leg) => ({
          payment_method: leg.paymentMethod,
          amount: leg.amount,
          reference_number: leg.referenceNumber ?? "",
        })),
      },
    });

    if (error) {
      return NextResponse.json(
        { error: { code: "CONFLICT", message: error.message, requestId } },
        { status: 409, headers: { "x-request-id": requestId } }
      );
    }

    const out = data as {
      duplicate: boolean;
      order_id: string;
      order_number: string;
      invoice_number?: string | null;
      total_amount: number;
    };

    return NextResponse.json(
      {
        ok: true,
        data: {
          duplicate: out.duplicate,
          orderId: out.order_id,
          orderNumber: out.order_number,
          invoiceNumber: out.invoice_number ?? null,
          totalAmount: out.total_amount,
        },
        requestId,
      },
      { status: 200, headers: { "x-request-id": requestId } }
    );
  } catch (err) {
    const status = err instanceof AppError ? err.statusCode : 500;
    return NextResponse.json(
      { error: toSafeClientError(err, requestId) },
      { status, headers: { "x-request-id": requestId } }
    );
  }
}
