import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/audit";
import { AppError, toSafeClientError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();

  try {
    const ctx = await requirePermission("documents.view");
    const { id } = await context.params;
    const url = new URL(request.url);
    const asDownload = url.searchParams.get("download") === "1";

    // Strictly fetch via RLS-enforced client so restricted employee docs are blocked automatically.
    const supabase = await createServerSupabaseClient();
    const { data: doc } = await supabase
      .from("documents")
      .select("id, storage_bucket, storage_path, file_name, archived_at")
      .eq("business_id", ctx.businessId)
      .eq("id", id)
      .maybeSingle();

    if (!doc || doc.archived_at !== null) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "Document not found or access denied.", requestId } },
        { status: 404, headers: { "x-request-id": requestId } }
      );
    }

    if (!doc.storage_path.startsWith(`${ctx.businessId}/`)) {
      return NextResponse.json(
        { error: { code: "FORBIDDEN", message: "Invalid document storage scope.", requestId } },
        { status: 403, headers: { "x-request-id": requestId } }
      );
    }

    const admin = createAdminSupabaseClient();
    const signed = await admin.storage
      .from(doc.storage_bucket)
      .createSignedUrl(
        doc.storage_path,
        120,
        asDownload ? { download: doc.file_name } : undefined
      );

    if (signed.error || !signed.data?.signedUrl) {
      return NextResponse.json(
        { error: { code: "STORAGE_ERROR", message: "Could not generate signed URL.", requestId } },
        { status: 500, headers: { "x-request-id": requestId } }
      );
    }

    await recordAuditLog({
      businessId: ctx.businessId,
      actorUserId: ctx.userId,
      actorEmail: ctx.email,
      module: "documents",
      action: "access_document",
      entityType: "document",
      entityId: doc.id,
    });

    return NextResponse.json(
      {
        signedUrl: signed.data.signedUrl,
        expiresInSeconds: 120,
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
